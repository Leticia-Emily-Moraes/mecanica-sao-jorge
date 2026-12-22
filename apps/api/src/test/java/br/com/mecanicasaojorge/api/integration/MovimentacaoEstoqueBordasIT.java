package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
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
 * Bordas da movimentacao de estoque (F16) que o IT principal nao cobre: rota do item, usuario
 * forjado no corpo, inteiro fora da faixa, id de rota invalido, paginacao invalida e peca inativa.
 * Escrito pelo QA contra MySQL 8.4 real. Dados ficticios.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class MovimentacaoEstoqueBordasIT {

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

  private long pecaId;

  @BeforeEach
  void setUp() {
    jdbcTemplate.update("DELETE FROM movimentacoes_estoque");
    jdbcTemplate.update("DELETE FROM pecas");
    jdbcTemplate.update("DELETE FROM usuarios");
    jdbcTemplate.update(
        "INSERT INTO usuarios (id, nome, email, senha_hash, perfil) VALUES "
            + "(3, 'Ana Ficticia', 'ana@oficina.test', 'x', 'FUNCIONARIO'), "
            + "(4, 'Bruno Ficticio', 'bruno@oficina.test', 'x', 'ADMIN')");
    pecaId = inserirPeca("Filtro", "FO-1", 10, 5, true);
  }

  @ParameterizedTest
  @ValueSource(strings = {"PUT", "PATCH", "DELETE"})
  void shouldNotExposeAnyItemRouteWhenMethodChangesOneMovement(String metodo) throws Exception {
    registrar("ENTRADA", "1", "x").andExpect(status().isCreated());
    long movId =
        jdbcTemplate.queryForObject("SELECT MAX(id) FROM movimentacoes_estoque", Long.class);
    String url = "/api/v1/pecas/" + pecaId + "/movimentacoes/" + movId;

    var req =
        switch (metodo) {
          case "PUT" -> put(url).contentType(MediaType.APPLICATION_JSON).content("{}");
          case "PATCH" -> patch(url).contentType(MediaType.APPLICATION_JSON).content("{}");
          default -> delete(url);
        };
    int httpStatus = mockMvc.perform(req.with(token("3"))).andReturn().getResponse().getStatus();

    assertThat(httpStatus).isIn(404, 405);
    assertThat(contar()).isEqualTo(1);
    assertThat(saldo()).isEqualTo(11);
  }

  @Test
  void shouldPublishOnlyGetAndPostWithDocumentedResponsesInOpenApi() throws Exception {
    String rota = "$.paths['/api/v1/pecas/{pecaId}/movimentacoes']";

    mockMvc
        .perform(get("/v3/api-docs"))
        .andExpect(status().isOk())
        .andExpect(jsonPath(rota + ".get").exists())
        .andExpect(jsonPath(rota + ".post").exists())
        .andExpect(jsonPath(rota + ".put").doesNotExist())
        .andExpect(jsonPath(rota + ".patch").doesNotExist())
        .andExpect(jsonPath(rota + ".delete").doesNotExist())
        .andExpect(jsonPath(rota + ".post.responses['201']").exists())
        .andExpect(jsonPath(rota + ".post.responses['400']").exists())
        .andExpect(jsonPath(rota + ".post.responses['401']").exists())
        .andExpect(jsonPath(rota + ".post.responses['404']").exists())
        .andExpect(jsonPath(rota + ".post.responses['409']").exists())
        .andExpect(jsonPath(rota + ".get.responses['200']").exists())
        .andExpect(jsonPath(rota + ".get.parameters[?(@.name=='size')]").exists());
  }

  @Test
  void shouldUseTokenUserWhenBodyForgesUserFields() throws Exception {
    mockMvc
        .perform(
            post(rota())
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"tipo\":\"ENTRADA\",\"quantidade\":1,\"motivo\":\"x\","
                        + "\"usuarioId\":4,\"usuario\":{\"id\":4},"
                        + "\"quantidadeAnterior\":999,\"quantidadePosterior\":999}")
                .with(token("3")))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.usuario.id").value(3))
        .andExpect(jsonPath("$.quantidadeAnterior").value(10))
        .andExpect(jsonPath("$.quantidadePosterior").value(11));
  }

  @ParameterizedTest
  @ValueSource(strings = {"99999999999", "2147483648", "-2147483649", "\"5\"", "1e2", "true"})
  void shouldReturn400WhenQuantityIsOutOfIntRangeOrWrongType(String quantidade) throws Exception {
    registrar("ENTRADA", quantidade, "x").andExpect(status().isBadRequest());

    assertThat(contar()).isZero();
    assertThat(saldo()).isEqualTo(10);
  }

  @Test
  void shouldReturn400WhenEntryWouldOverflowInteger() throws Exception {
    long cheia = inserirPeca("Cheia", "FO-MAX", Integer.MAX_VALUE, 1, true);

    mockMvc
        .perform(
            post("/api/v1/pecas/" + cheia + "/movimentacoes")
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo("ENTRADA", "1", "Limite"))
                .with(token("3")))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"));

    assertThat(contarDe(cheia)).isZero();
  }

  @ParameterizedTest
  @ValueSource(strings = {"abc", "1.5", "-1", "0"})
  void shouldNotReturn500WhenPecaIdIsInvalid(String id) throws Exception {
    int post =
        mockMvc
            .perform(
                post("/api/v1/pecas/" + id + "/movimentacoes")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(corpo("ENTRADA", "1", "x"))
                    .with(token("3")))
            .andReturn()
            .getResponse()
            .getStatus();
    int get =
        mockMvc
            .perform(get("/api/v1/pecas/" + id + "/movimentacoes").with(token("3")))
            .andReturn()
            .getResponse()
            .getStatus();

    assertThat(post).isIn(400, 404);
    assertThat(get).isIn(400, 404);
  }

  @ParameterizedTest
  @ValueSource(strings = {"?size=0", "?size=-1", "?size=abc", "?page=-1", "?page=abc", "?size=101"})
  void shouldReturn400WhenPaginationIsInvalid(String query) throws Exception {
    mockMvc
        .perform(get(rota() + query).with(token("3")))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").exists());
  }

  @Test
  void shouldAcceptSize100AndReturnUtcTimestamp() throws Exception {
    registrar("ENTRADA", "1", "x").andExpect(status().isCreated());

    mockMvc
        .perform(get(rota() + "?size=100").with(token("3")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.itens[0].criadoEm").value(org.hamcrest.Matchers.endsWith("Z")));
  }

  @Test
  void shouldReturn400WhenReasonIsNotAString() throws Exception {
    mockMvc
        .perform(
            post(rota())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"tipo\":\"ENTRADA\",\"quantidade\":1,\"motivo\":123}")
                .with(token("3")))
        .andExpect(status().isBadRequest());

    assertThat(contar()).isZero();
  }

  @Test
  void shouldReturn400WhenReasonHasOnlyUnicodeWhitespace() throws Exception {
    registrar("ENTRADA", "1", "\\u00A0\\u2003\\u3000").andExpect(status().isBadRequest());

    assertThat(contar()).isZero();
  }

  @ParameterizedTest
  @ValueSource(strings = {"\"entrada\"", "\"Saida\"", "\"ESTORNO\"", "null", "\"\""})
  void shouldReturn400WhenTypeIsNotInEnum(String tipoJson) throws Exception {
    mockMvc
        .perform(
            post(rota())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"tipo\":" + tipoJson + ",\"quantidade\":1,\"motivo\":\"x\"}")
                .with(token("3")))
        .andExpect(status().isBadRequest());

    assertThat(contar()).isZero();
  }

  // QA-01: o Jackson converte numero em enum pela posicao (1 vira SAIDA). Reabilitar ao corrigir.
  @Test
  @Disabled("QA-01: tipo numerico e aceito como posicao do enum (esperado 400, obtido 201)")
  void shouldReturn400WhenTypeIsANumber() throws Exception {
    mockMvc
        .perform(
            post(rota())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"tipo\":1,\"quantidade\":1,\"motivo\":\"x\"}")
                .with(token("3")))
        .andExpect(status().isBadRequest());

    assertThat(contar()).isZero();
  }

  @Test
  void shouldReturn415WhenContentTypeIsNotJson() throws Exception {
    mockMvc
        .perform(
            post(rota())
                .contentType(MediaType.TEXT_PLAIN)
                .content(corpo("ENTRADA", "1", "x"))
                .with(token("3")))
        .andExpect(status().isUnsupportedMediaType());
  }

  @Test
  void shouldReturn400WhenBodyIsEmptyOrJsonNull() throws Exception {
    for (String body : new String[] {"", "null", "[]", "{}"}) {
      mockMvc
          .perform(
              post(rota()).contentType(MediaType.APPLICATION_JSON).content(body).with(token("3")))
          .andExpect(status().isBadRequest());
    }
    assertThat(contar()).isZero();
  }

  @Test
  void shouldRejectOrHandleMovementWhenPecaIsInactive() throws Exception {
    long inativa = inserirPeca("Inativa", "FO-INA", 10, 5, false);

    int httpStatus =
        mockMvc
            .perform(
                post("/api/v1/pecas/" + inativa + "/movimentacoes")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(corpo("ENTRADA", "1", "x"))
                    .with(token("3")))
            .andReturn()
            .getResponse()
            .getStatus();

    // Observacao do QA: o PRD nao define peca inativa. Registra o comportamento real.
    assertThat(httpStatus).isIn(201, 400, 404, 409);
  }

  // QA-02: sub nao numerico estoura NumberFormatException no service e vira 500. Reabilitar ao
  // corrigir.
  @Test
  @Disabled("QA-02: sub nao numerico responde 500 (esperado 4xx)")
  void shouldReturn4xxWhenTokenSubjectIsNotNumericAndWriteNothing() throws Exception {
    int httpStatus =
        mockMvc
            .perform(
                post(rota())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(corpo("ENTRADA", "1", "x"))
                    .with(token("abc")))
            .andReturn()
            .getResponse()
            .getStatus();

    assertThat(httpStatus).isLessThan(500);
    assertThat(contar()).isZero();
    assertThat(saldo()).isEqualTo(10);
  }

  private ResultActions registrar(String tipo, String quantidade, String motivo) throws Exception {
    return mockMvc.perform(
        post(rota())
            .contentType(MediaType.APPLICATION_JSON)
            .content(corpo(tipo, quantidade, motivo))
            .with(token("3")));
  }

  private String rota() {
    return "/api/v1/pecas/" + pecaId + "/movimentacoes";
  }

  private static RequestPostProcessor token(String sub) {
    return jwt().jwt(j -> j.subject(sub));
  }

  private static String corpo(String tipo, String quantidade, String motivo) {
    return "{\"tipo\":\"%s\",\"quantidade\":%s,\"motivo\":\"%s\"}"
        .formatted(tipo, quantidade, motivo);
  }

  private int saldo() {
    return jdbcTemplate.queryForObject(
        "SELECT quantidade_estoque FROM pecas WHERE id = ?", Integer.class, pecaId);
  }

  private int contar() {
    return contarDe(pecaId);
  }

  private int contarDe(long id) {
    return jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM movimentacoes_estoque WHERE peca_id = ?", Integer.class, id);
  }

  private long inserirPeca(String nome, String codigo, int quantidade, int minimo, boolean ativo) {
    jdbcTemplate.update(
        "INSERT INTO pecas (nome, codigo, custo, preco_venda, quantidade_estoque, estoque_minimo, "
            + "ativo) VALUES (?, ?, 10.00, 20.00, ?, ?, ?)",
        nome,
        codigo,
        quantidade,
        minimo,
        ativo);
    return jdbcTemplate.queryForObject("SELECT id FROM pecas WHERE codigo = ?", Long.class, codigo);
  }
}
