package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * QA da F12: entrada hostil e bordas em PUT /api/v1/servicos/{id}. Nenhuma entrada pode virar 5xx,
 * vazar detalhe interno nem alterar a linha. Cobre tambem a reativacao (US-SRV-ED-01) e o 401 com
 * token invalido (US-SRV-ED-11), que os outros ITs da F12 nao cobriam. MySQL 8.4 real.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class ServicoAtualizarEntradaHostilIT {

  private static final String CORPO_VALIDO =
      "{\"nome\":\"Alterado\",\"valorPadraoMaoObra\":99,\"tempoEstimadoHoras\":2,\"ativo\":true}";

  @Container
  static final MySQLContainer<?> MYSQL =
      new MySQLContainer<>("mysql:8.4")
          .withDatabaseName("mecanica_sao_jorge_qa")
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

  private long idAtivo;
  private long idInativo;

  @BeforeEach
  void setUp() {
    jdbcTemplate.update("DELETE FROM ordens_servico_servicos");
    jdbcTemplate.update("DELETE FROM servicos");
    idAtivo = semear("Freio original", 60, true);
    idInativo = semear("Correia original", 80, false);
  }

  @ParameterizedTest
  @ValueSource(strings = {"1e400", "-1e400", "1E+400", "1e-400"})
  void shouldReturn400AndKeepRowWhenNumberHasHugeExponent(String numero) throws Exception {
    MvcResult resultado =
        enviar(
                idAtivo,
                "{\"nome\":\"Freio\",\"valorPadraoMaoObra\":"
                    + numero
                    + ",\"tempoEstimadoHoras\":1.5,\"ativo\":true}")
            .andReturn();

    assertThat(resultado.getResponse().getStatus()).isEqualTo(400);
    assertThat(resultado.getResponse().getContentAsString())
        .doesNotContain("Exception", "\tat ", "java.");
    assertThat(nomeDe(idAtivo)).isEqualTo("Freio original");
  }

  @Test
  void shouldNotReturn5xxWhenNameHasNulCharacter() throws Exception {
    MvcResult resultado =
        enviar(
                idAtivo,
                "{\"nome\":\"Fre\\u0000io\",\"valorPadraoMaoObra\":60,"
                    + "\"tempoEstimadoHoras\":1.5,\"ativo\":true}")
            .andReturn();

    assertThat(resultado.getResponse().getStatus()).isLessThan(500);
  }

  @Test
  void shouldReturn400AndKeepRowWhenNameIsHundredThousandCharacters() throws Exception {
    enviar(
            idAtivo,
            "{\"nome\":\""
                + "a".repeat(100_000)
                + "\",\"valorPadraoMaoObra\":60,\"tempoEstimadoHoras\":1.5,\"ativo\":true}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("nome"));

    assertThat(nomeDe(idAtivo)).isEqualTo("Freio original");
  }

  @Test
  void shouldReturn400AndKeepRowWhenNameHasOnlyNonBreakingSpaces() throws Exception {
    enviar(
            idAtivo,
            "{\"nome\":\"\\u00A0\\u00A0\",\"valorPadraoMaoObra\":60,"
                + "\"tempoEstimadoHoras\":1.5,\"ativo\":true}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("nome"));

    assertThat(nomeDe(idAtivo)).isEqualTo("Freio original");
  }

  @Test
  void shouldStoreSqlInjectionPayloadAsPlainTextWhenNameHasIt() throws Exception {
    enviar(
            idAtivo,
            "{\"nome\":\"x'; DROP TABLE servicos; --\",\"valorPadraoMaoObra\":60,"
                + "\"tempoEstimadoHoras\":1.5,\"ativo\":true}")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.nome").value("x'; DROP TABLE servicos; --"));

    assertThat(total()).isEqualTo(2);
  }

  @Test
  void shouldReturn415AndKeepRowWhenContentTypeIsNotJson() throws Exception {
    mockMvc
        .perform(
            put("/api/v1/servicos/" + idAtivo)
                .with(jwt().jwt(j -> j.subject("3")))
                .contentType(MediaType.TEXT_PLAIN)
                .content(CORPO_VALIDO))
        .andExpect(status().isUnsupportedMediaType());

    assertThat(nomeDe(idAtivo)).isEqualTo("Freio original");
  }

  @Test
  void shouldReturn400ParametroInvalidoWhenIdIsNotNumeric() throws Exception {
    mockMvc
        .perform(
            put("/api/v1/servicos/abc")
                .with(jwt().jwt(j -> j.subject("3")))
                .contentType(MediaType.APPLICATION_JSON)
                .content(CORPO_VALIDO))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("PARAMETRO_INVALIDO"));
  }

  @Test
  void shouldReturn400ParametroInvalidoWhenIdOverflowsLong() throws Exception {
    mockMvc
        .perform(
            put("/api/v1/servicos/99999999999999999999")
                .with(jwt().jwt(j -> j.subject("3")))
                .contentType(MediaType.APPLICATION_JSON)
                .content(CORPO_VALIDO))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("PARAMETRO_INVALIDO"));
  }

  @Test
  void shouldReturn404WhenIdIsNegative() throws Exception {
    enviar(-1, CORPO_VALIDO)
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("SERVICO_NAO_ENCONTRADO"));
  }

  @Test
  void shouldReturn400AndKeepRowWhenAtivoIsStringInsteadOfBoolean() throws Exception {
    enviar(
            idAtivo,
            "{\"nome\":\"Freio\",\"valorPadraoMaoObra\":60,\"tempoEstimadoHoras\":1,"
                + "\"ativo\":\"false\"}")
        .andExpect(status().isBadRequest());

    assertThat(ativoDe(idAtivo)).isTrue();
  }

  @Test
  void shouldReturn400AndKeepRowWhenAtivoIsNull() throws Exception {
    enviar(
            idAtivo,
            "{\"nome\":\"Freio\",\"valorPadraoMaoObra\":60,\"tempoEstimadoHoras\":1,"
                + "\"ativo\":null}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("ativo"));

    assertThat(ativoDe(idAtivo)).isTrue();
  }

  @Test
  void shouldIgnoreIdInBodyAndTouchOnlyPathServiceWhenBodyCarriesAnotherId() throws Exception {
    enviar(
            idAtivo,
            "{\"id\":"
                + idInativo
                + ",\"nome\":\"Freio novo\",\"valorPadraoMaoObra\":61,"
                + "\"tempoEstimadoHoras\":1,\"ativo\":true}")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value((int) idAtivo));

    assertThat(nomeDe(idAtivo)).isEqualTo("Freio novo");
    assertThat(nomeDe(idInativo)).isEqualTo("Correia original");
    assertThat(ativoDe(idInativo)).isFalse();
  }

  @Test
  void shouldReturn200AndReactivateWhenInactiveServiceNameIsFreeAmongOthers() throws Exception {
    enviar(
            idInativo,
            "{\"nome\":\"Correia original\",\"valorPadraoMaoObra\":80,"
                + "\"tempoEstimadoHoras\":1,\"ativo\":true}")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.ativo").value(true));

    assertThat(ativoDe(idInativo)).isTrue();
  }

  @ParameterizedTest
  @ValueSource(strings = {"Bearer abc.def.ghi", "Bearer ", "Basic YTpi", "abc"})
  void shouldReturn401AndKeepRowWhenAuthorizationHeaderIsInvalid(String cabecalho)
      throws Exception {
    mockMvc
        .perform(
            put("/api/v1/servicos/" + idAtivo)
                .header(HttpHeaders.AUTHORIZATION, cabecalho)
                .contentType(MediaType.APPLICATION_JSON)
                .content(CORPO_VALIDO))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.codigo").value("NAO_AUTENTICADO"));

    assertThat(nomeDe(idAtivo)).isEqualTo("Freio original");
  }

  private ResultActions enviar(long id, String conteudo) throws Exception {
    return mockMvc.perform(
        put("/api/v1/servicos/" + id)
            .with(jwt().jwt(j -> j.subject("3")))
            .contentType(MediaType.APPLICATION_JSON)
            .content(conteudo));
  }

  private long semear(String nome, int valor, boolean ativo) {
    jdbcTemplate.update(
        "INSERT INTO servicos (nome, valor_padrao_mao_obra, tempo_estimado_horas, ativo) "
            + "VALUES (?, ?, 1, ?)",
        nome,
        valor,
        ativo);
    return jdbcTemplate.queryForObject("SELECT id FROM servicos WHERE nome = ?", Long.class, nome);
  }

  private String nomeDe(long id) {
    return jdbcTemplate.queryForObject("SELECT nome FROM servicos WHERE id = ?", String.class, id);
  }

  private boolean ativoDe(long id) {
    return jdbcTemplate.queryForObject(
        "SELECT ativo FROM servicos WHERE id = ?", Boolean.class, id);
  }

  private long total() {
    return jdbcTemplate.queryForObject("SELECT COUNT(*) FROM servicos", Long.class);
  }
}
