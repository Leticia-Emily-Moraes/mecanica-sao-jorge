package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Fluxos de ponta a ponta do catalogo, so pela API e contra MySQL 8.4 real (QA, criterios 5, 10 e
 * 14 da F05a). Cada teste cria seus proprios dados pela API; o banco so e consultado para conferir.
 * Dados ficticios.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class CatalogoFluxosCriticosIT {

  @Container
  static final MySQLContainer<?> MYSQL =
      new MySQLContainer<>("mysql:8.4")
          .withDatabaseName("mecanica_sao_jorge_it")
          .withUsername("mecanica_it")
          .withPassword("mecanica_it_password");

  @DynamicPropertySource
  static void datasourceProperties(DynamicPropertyRegistry registry) {
    registry.add("spring.datasource.url", MYSQL::getJdbcUrl);
    registry.add("spring.datasource.username", MYSQL::getUsername);
    registry.add("spring.datasource.password", MYSQL::getPassword);
    registry.add("jwt.secret", () -> "it-test-secret-nao-usar-em-producao-0123456789");
  }

  @Autowired private MockMvc mockMvc;
  @Autowired private JdbcTemplate jdbcTemplate;

  @BeforeEach
  void setUp() {
    jdbcTemplate.update("DELETE FROM movimentacoes_estoque");
    jdbcTemplate.update("DELETE FROM pecas");
    jdbcTemplate.update("DELETE FROM servicos");
    jdbcTemplate.update("DELETE FROM usuarios");
    jdbcTemplate.update(
        "INSERT INTO usuarios (id, nome, email, senha_hash, perfil) VALUES (3, 'Ana Ficticia',"
            + " 'ana.ficticia@oficina.test', 'x', 'FUNCIONARIO')");
  }

  // Criterio 14 (US-PEC-04): peca criada pela API, historico lido pela API.
  @Test
  void shouldShowInitialEntryInHistoryWhenPecaIsCreatedThroughApiWithInitialQuantity()
      throws Exception {
    long pecaId =
        idDe(
            enviar(
                post("/api/v1/pecas"),
                "{\"nome\":\"Filtro de ar\",\"codigo\":\"FA-1\",\"custo\":10.00,"
                    + "\"precoVenda\":25.00,\"quantidadeInicial\":7,\"estoqueMinimo\":2}"));

    mockMvc
        .perform(get("/api/v1/pecas/" + pecaId + "/movimentacoes").with(token()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalItens").value(1))
        .andExpect(jsonPath("$.itens[0].tipo").value("ENTRADA"))
        .andExpect(jsonPath("$.itens[0].quantidade").value(7))
        .andExpect(jsonPath("$.itens[0].quantidadePosterior").value(7))
        .andExpect(jsonPath("$.itens[0].motivo").value("Estoque inicial"))
        .andExpect(jsonPath("$.itens[0].usuario.id").value(3))
        .andExpect(jsonPath("$.itens[0].criadoEm").exists());
  }

  // Criterio 10 (US-SRV-10): servico criado e inativado pela API; so o filtro esconde.
  @Test
  void shouldHideInactivatedServiceOnlyFromActiveFilterWhenInactivatedThroughApi()
      throws Exception {
    long servicoId =
        idDe(
            enviar(
                post("/api/v1/servicos"),
                "{\"nome\":\"Alinhamento\",\"valorPadraoMaoObra\":80.00,"
                    + "\"tempoEstimadoHoras\":1.5}"));

    enviar(
            put("/api/v1/servicos/" + servicoId),
            "{\"nome\":\"Alinhamento\",\"valorPadraoMaoObra\":80.00,"
                + "\"tempoEstimadoHoras\":1.5,\"ativo\":false}")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.ativo").value(false));

    mockMvc
        .perform(get("/api/v1/servicos").param("ativo", "true").with(token()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalItens").value(0));
    mockMvc
        .perform(get("/api/v1/servicos").with(token()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalItens").value(1))
        .andExpect(jsonPath("$.itens[0].ativo").value(false));
    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM servicos WHERE id = ?", Integer.class, servicoId))
        .isEqualTo(1);
  }

  // Criterio 5 (US-SRV-05): 401 sem token em todas as rotas do catalogo.
  @Test
  void shouldReturn401WithoutBodyDataWhenThereIsNoTokenOnAnyCatalogRoute() throws Exception {
    long pecaId = criarPeca("Vela", "VE-1");
    String movimentacoes = "/api/v1/pecas/" + pecaId + "/movimentacoes";
    String corpoMov = "{\"tipo\":\"ENTRADA\",\"quantidade\":1,\"motivo\":\"x\"}";

    for (var requisicao :
        java.util.List.of(
            get("/api/v1/servicos"),
            get("/api/v1/pecas"),
            get(movimentacoes),
            post("/api/v1/servicos").contentType(MediaType.APPLICATION_JSON).content("{}"),
            post("/api/v1/pecas").contentType(MediaType.APPLICATION_JSON).content("{}"),
            post(movimentacoes).contentType(MediaType.APPLICATION_JSON).content(corpoMov),
            put("/api/v1/servicos/1").contentType(MediaType.APPLICATION_JSON).content("{}"),
            put("/api/v1/pecas/" + pecaId).contentType(MediaType.APPLICATION_JSON).content("{}"))) {
      mockMvc
          .perform(requisicao)
          .andExpect(status().isUnauthorized())
          .andExpect(jsonPath("$.itens").doesNotExist());
    }
    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM movimentacoes_estoque WHERE peca_id = ?",
                Integer.class,
                pecaId))
        .isEqualTo(1); // so o "Estoque inicial" da criacao
  }

  // Criterio 5: com token, 2xx para peca existente e 404 PECA_NAO_ENCONTRADA para inexistente.
  @Test
  void shouldReturn2xxForExistingPecaAnd404WhenPecaDoesNotExistWithToken() throws Exception {
    long pecaId = criarPeca("Correia", "CO-1");

    mockMvc.perform(get("/api/v1/pecas").with(token())).andExpect(status().isOk());
    mockMvc
        .perform(get("/api/v1/pecas/" + pecaId + "/movimentacoes").with(token()))
        .andExpect(status().isOk());
    enviar(
            post("/api/v1/pecas/" + pecaId + "/movimentacoes"),
            "{\"tipo\":\"ENTRADA\",\"quantidade\":1,\"motivo\":\"x\"}")
        .andExpect(status().isCreated());
    mockMvc
        .perform(get("/api/v1/pecas/999999/movimentacoes").with(token()))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("PECA_NAO_ENCONTRADA"));
    enviar(
            post("/api/v1/pecas/999999/movimentacoes"),
            "{\"tipo\":\"ENTRADA\",\"quantidade\":1,\"motivo\":\"x\"}")
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("PECA_NAO_ENCONTRADA"));
  }

  private long criarPeca(String nome, String codigo) throws Exception {
    return idDe(
        enviar(
            post("/api/v1/pecas"),
            "{\"nome\":\""
                + nome
                + "\",\"codigo\":\""
                + codigo
                + "\",\"custo\":1.00,\"precoVenda\":2.00,\"quantidadeInicial\":1,"
                + "\"estoqueMinimo\":0}"));
  }

  private ResultActions enviar(
      org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder metodo,
      String corpo)
      throws Exception {
    return mockMvc.perform(
        metodo.contentType(MediaType.APPLICATION_JSON).content(corpo).with(token()));
  }

  private static long idDe(ResultActions resposta) throws Exception {
    String corpo = resposta.andReturn().getResponse().getContentAsString();
    return ((Number) JsonPath.read(corpo, "$.id")).longValue();
  }

  private static RequestPostProcessor token() {
    return jwt().jwt(j -> j.subject("3"));
  }
}
