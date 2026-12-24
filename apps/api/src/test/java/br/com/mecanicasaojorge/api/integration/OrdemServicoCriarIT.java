package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.classic.spi.IThrowableProxy;
import ch.qos.logback.core.read.ListAppender;
import com.jayway.jsonpath.JsonPath;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * POST /api/v1/ordens-servico de ponta a ponta contra MySQL real (F18). Todos os nomes, placas e
 * documentos sao ficticios.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
@Testcontainers
class OrdemServicoCriarIT {

  private static final String URL = "/api/v1/ordens-servico";
  private static final String CPF = "123.456.789-09";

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
  @LocalServerPort private int porta;

  private long cliente;
  private long veiculo;

  @BeforeEach
  void preparar() {
    jdbcTemplate.update("DELETE FROM ordens_servico");
    jdbcTemplate.update("DELETE FROM veiculos");
    jdbcTemplate.update("DELETE FROM clientes");
    cliente = cliente("Maria Ficticia");
    veiculo = veiculo(cliente, "ABC1234");
  }

  /** US-OS-07. */
  @Test
  void shouldCreateOpenOrderAndListItWhenRequestIsValid() throws Exception {
    String previsao = hoje().plusDays(5).toString();

    String json =
        abrir(corpo(cliente, veiculo, "Freio falhando", previsao))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("ABERTA"))
            .andExpect(jsonPath("$.descricaoProblema").value("Freio falhando"))
            .andExpect(jsonPath("$.previsaoEntrega").value(previsao))
            .andExpect(jsonPath("$.cliente.id").value(cliente))
            .andExpect(jsonPath("$.veiculo.id").value(veiculo))
            .andReturn()
            .getResponse()
            .getContentAsString();

    int id = JsonPath.read(json, "$.id");
    assertThat(JsonPath.<Map<String, Object>>read(json, "$").keySet())
        .containsExactlyInAnyOrder(
            "id",
            "status",
            "dataAbertura",
            "previsaoEntrega",
            "descricaoProblema",
            "valorTotal",
            "cliente",
            "veiculo");
    assertRecente(JsonPath.read(json, "$.dataAbertura"));
    mockMvc
        .perform(get(URL).with(jwt()))
        .andExpect(jsonPath("$.itens[0].id").value(id))
        .andExpect(jsonPath("$.itens[0].status").value("ABERTA"));
  }

  @Test
  void shouldReturnLocationOfCreatedOrderWhenRequestIsValid() throws Exception {
    ResultActions resposta = abrir(corpoValido());

    long id = jdbcTemplate.queryForObject("SELECT MAX(id) FROM ordens_servico", Long.class);
    resposta.andExpect(header().string("Location", URL + "/" + id));
  }

  /** Nomes do card. */
  @Test
  void shouldAcceptSnakeCaseNamesWhenBodyUsesThem() throws Exception {
    abrir(
            "{\"cliente_id\":%d,\"veiculo_id\":%d,\"descricao_problema\":\"Freio\","
                    .formatted(cliente, veiculo)
                + "\"previsao_entrega\":\"%s\"}".formatted(hoje()))
        .andExpect(status().isCreated());
  }

  /** US-OS-08. */
  @Test
  void shouldReturn422WhenVehicleBelongsToAnotherClient() throws Exception {
    long outro = veiculo(cliente("Joao Ficticio"), "XYZ9876");

    abrir(corpo(cliente, outro, "Freio", hoje().toString()))
        .andExpect(status().isUnprocessableEntity())
        .andExpect(jsonPath("$.codigo").value("VEICULO_DE_OUTRO_CLIENTE"))
        .andExpect(jsonPath("$.mensagem").value("Veículo não pertence ao cliente informado"));

    assertThat(total()).isZero();
  }

  /** US-OS-09A. */
  @Test
  void shouldReturn400OnDescriptionWhenItIsMissingOrBlank() throws Exception {
    for (String descricao : new String[] {null, "\"\"", "\"   \"", "\"\\u00a0\\u00a0\""}) {
      assertCampoInvalido(
          "{\"clienteId\":%d,\"veiculoId\":%d,\"previsaoEntrega\":\"%s\"%s}"
              .formatted(
                  cliente,
                  veiculo,
                  hoje(),
                  descricao == null ? "" : ",\"descricaoProblema\":" + descricao),
          "descricaoProblema");
    }
  }

  /** US-OS-09B, mais o limite exato gravado inteiro com caracteres de 3 bytes. */
  @Test
  void shouldAcceptDescriptionAtTheLimitAndReject400AboveIt() throws Exception {
    assertCampoInvalido(
        corpo(cliente, veiculo, "a".repeat(16_384), hoje().toString()), "descricaoProblema");

    String limite = "€".repeat(16_383);
    abrir(corpo(cliente, veiculo, limite, hoje().toString())).andExpect(status().isCreated());

    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT descricao_problema FROM ordens_servico", String.class))
        .isEqualTo(limite);
  }

  /** US-OS-10A: hoje entra, ontem nao. */
  @Test
  void shouldReturn400OnForecastWhenItIsInThePastAndAcceptToday() throws Exception {
    assertCampoInvalido(
        corpo(cliente, veiculo, "Freio", hoje().minusDays(1).toString()), "previsaoEntrega");

    abrir(corpo(cliente, veiculo, "Freio", hoje().toString())).andExpect(status().isCreated());
  }

  /** Ano que a coluna DATE nao guarda e entrada invalida, nao erro interno. */
  @Test
  void shouldReturn400OnForecastWhenYearExceedsTheColumnRange() throws Exception {
    for (String previsao : new String[] {"+10000-01-01", "+999999999-01-01"}) {
      assertCampoInvalido(corpo(cliente, veiculo, "Freio", previsao), "previsaoEntrega");
    }
  }

  /** US-OS-10B. */
  @Test
  void shouldReturn400OnForecastWhenItIsMissing() throws Exception {
    assertCampoInvalido(
        "{\"clienteId\":%d,\"veiculoId\":%d,\"descricaoProblema\":\"Freio\"}"
            .formatted(cliente, veiculo),
        "previsaoEntrega");
  }

  /** US-OS-11. */
  @Test
  void shouldReturn404WhenClientOrVehicleDoesNotExist() throws Exception {
    abrir(corpo(999_999, veiculo, "Freio", hoje().toString()))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.mensagem").value("Cliente não encontrado"));
    abrir(corpo(cliente, 999_999, "Freio", hoje().toString()))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.mensagem").value("Veículo não encontrado"));

    assertThat(total()).isZero();
  }

  /** US-OS-11E, mais ids que nao sao inteiro positivo (1.5 nao pode virar 1). */
  @Test
  void shouldReturn400OnIdWhenItIsMissingOrNotAPositiveInteger() throws Exception {
    String resto = "\"descricaoProblema\":\"Freio\",\"previsaoEntrega\":\"%s\"".formatted(hoje());
    for (String id : new String[] {null, "null", "0", "-1", "1.5", "\"1\"", "true"}) {
      String semCliente = id == null ? "" : "\"clienteId\":" + id + ",";
      String semVeiculo = id == null ? "" : "\"veiculoId\":" + id + ",";
      assertCampoInvalido(
          "{" + semCliente + "\"veiculoId\":" + veiculo + "," + resto + "}", "clienteId");
      assertCampoInvalido(
          "{" + semVeiculo + "\"clienteId\":" + cliente + "," + resto + "}", "veiculoId");
    }
  }

  @Test
  void shouldReturn400WithoutEchoingValueWhenDateIsMalformed() throws Exception {
    String json =
        abrir(corpo(cliente, veiculo, "Freio", "2026-02-30"))
            .andExpect(status().isBadRequest())
            .andReturn()
            .getResponse()
            .getContentAsString();

    assertThat(json).doesNotContain("2026-02-30");
    assertThat(total()).isZero();
  }

  /** US-OS-11A. */
  @Test
  void shouldReturn401WhenTokenIsMissingOrInvalid() throws Exception {
    mockMvc
        .perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(corpoValido()))
        .andExpect(status().isUnauthorized());
    mockMvc
        .perform(
            post(URL)
                .header("Authorization", "Bearer token.invalido.aqui")
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpoValido()))
        .andExpect(status().isUnauthorized());

    assertThat(total()).isZero();
  }

  /** US-OS-11B. */
  @Test
  void shouldIgnoreServerControlledFieldsWhenBodyIncludesThem() throws Exception {
    String corpo =
        corpoValido().replace("}", "")
            + ",\"id\":777,\"status\":\"ENTREGUE\",\"dataAbertura\":\"2001-01-01T00:00:00Z\","
            + "\"data_abertura\":\"2001-01-01T00:00:00Z\",\"valorTotal\":999.00,\"desconto\":10}";

    String json =
        abrir(corpo)
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("ABERTA"))
            .andReturn()
            .getResponse()
            .getContentAsString();

    assertRecente(JsonPath.read(json, "$.dataAbertura"));
    assertThat(JsonPath.<Integer>read(json, "$.id")).isNotEqualTo(777);
    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT valor_total + desconto FROM ordens_servico", Double.class))
        .isZero();
  }

  /** US-OS-11C. */
  @Test
  void shouldCreateAnotherOrderWhenVehicleHasUnfinishedOnes() throws Exception {
    for (String aberta : new String[] {"ABERTA", "EM_ANALISE"}) {
      jdbcTemplate.update(
          "INSERT INTO ordens_servico (cliente_id, veiculo_id, status) VALUES (?, ?, ?)",
          cliente,
          veiculo,
          aberta);
    }
    List<Map<String, Object>> antes =
        jdbcTemplate.queryForList("SELECT * FROM ordens_servico ORDER BY id");

    abrir(corpoValido())
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.status").value("ABERTA"));

    assertThat(jdbcTemplate.queryForList("SELECT * FROM ordens_servico ORDER BY id"))
        .hasSize(3)
        .startsWith(antes.get(0), antes.get(1));
  }

  /** US-OS-12A: sucesso e erros, com a aplicacao inteira em TRACE. */
  @Test
  void shouldKeepDescriptionOutOfEveryLogLineAndErrorBody() throws Exception {
    Logger raiz = (Logger) LoggerFactory.getLogger(org.slf4j.Logger.ROOT_LOGGER_NAME);
    Level nivelAnterior = raiz.getLevel();
    // Formata na hora do log: depois, o PreparedStatement fechado nao mostra mais os valores.
    ListAppender<ILoggingEvent> logs =
        new ListAppender<>() {
          @Override
          protected void append(ILoggingEvent evento) {
            evento.getFormattedMessage();
            super.append(evento);
          }
        };
    logs.start();
    raiz.addAppender(logs);
    raiz.setLevel(Level.TRACE);
    List<String> respostasDeErro = new ArrayList<>();
    try {
      String texto = "Cliente informou CPF " + CPF;
      abrir(corpo(cliente, veiculo, texto, hoje().toString())).andExpect(status().isCreated());
      // A listagem le a entidade inteira, descricao incluida.
      mockMvc.perform(get(URL).with(jwt())).andExpect(status().isOk());
      for (String invalido :
          new String[] {
            corpo(cliente, veiculo, texto + "a".repeat(16_384), hoje().toString()),
            corpo(cliente, veiculo, texto, hoje().minusDays(1).toString()),
            corpo(999_999, veiculo, texto, hoje().toString()),
            corpo(cliente, veiculo(cliente("Joao Ficticio"), "XYZ9876"), texto, "" + hoje()),
            "{\"descricaoProblema\":\"" + texto,
            "{\"descricaoProblema\":{\"cpf\":\"" + CPF + "\"}}",
            "{\"descricaoProblema\":12345678909}",
            "{\"previsaoEntrega\":\"" + CPF + "\"}"
          }) {
        respostasDeErro.add(
            abrir(invalido)
                .andExpect(status().is4xxClientError())
                .andReturn()
                .getResponse()
                .getContentAsString());
      }
      // Pelo Tomcat de verdade: o MockMvc nao passa pela leitura do socket.
      enviarPorHttp(corpo(cliente, veiculo, texto, hoje().toString()));
    } finally {
      raiz.setLevel(nivelAnterior);
      raiz.detachAppender(logs);
      logs.stop();
    }

    assertThat(logs.list).isNotEmpty();
    // A falha lista so os nomes dos loggers que vazaram.
    assertThat(
            logs.list.stream()
                .filter(
                    evento -> {
                      String linha = linhaCompleta(evento);
                      return linha.contains(CPF) || linha.contains("12345678909");
                    })
                .map(ILoggingEvent::getLoggerName)
                .distinct())
        .isEmpty();
    assertThat(respostasDeErro)
        .noneMatch(corpo -> corpo.contains(CPF) || corpo.contains("12345678909"));
  }

  /** US-OS-12B. */
  @Test
  void shouldDocumentEndpointWithBodyAndStatusCodes() throws Exception {
    String json =
        mockMvc
            .perform(get("/v3/api-docs").with(jwt()))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

    Map<String, Object> operacao = JsonPath.read(json, "$.paths['" + URL + "'].post");
    assertThat(JsonPath.<Map<String, Object>>read(operacao, "$.responses").keySet())
        .contains("201", "400", "401", "404", "422");
    assertThat(
            JsonPath.<String>read(
                operacao, "$.requestBody.content['application/json'].schema['$ref']"))
        .endsWith("/OrdemServicoCreateRequest");
    assertThat(
            JsonPath.<Map<String, Object>>read(
                    json, "$.components.schemas.OrdemServicoCreateRequest.properties")
                .keySet())
        .containsExactlyInAnyOrder(
            "clienteId", "veiculoId", "descricaoProblema", "previsaoEntrega");
  }

  /** Token invalido de proposito: basta o servidor ler a requisicao. */
  private void enviarPorHttp(String corpo) throws Exception {
    HttpRequest requisicao =
        HttpRequest.newBuilder(URI.create("http://localhost:" + porta + URL))
            .header("Content-Type", "application/json")
            .header("Authorization", "Bearer token.invalido.aqui")
            .POST(HttpRequest.BodyPublishers.ofString(corpo))
            .build();
    try (HttpClient http = HttpClient.newHttpClient()) {
      assertThat(http.send(requisicao, HttpResponse.BodyHandlers.discarding()).statusCode())
          .isEqualTo(401);
    }
  }

  private static String linhaCompleta(ILoggingEvent evento) {
    StringBuilder linha = new StringBuilder(evento.getFormattedMessage());
    for (IThrowableProxy erro = evento.getThrowableProxy(); erro != null; erro = erro.getCause()) {
      linha.append(' ').append(erro.getMessage());
    }
    return linha.toString();
  }

  private static LocalDate hoje() {
    return LocalDate.now(ZoneId.of("America/Sao_Paulo"));
  }

  private static void assertRecente(String instante) {
    assertThat(Duration.between(Instant.parse(instante), Instant.now()).abs())
        .isLessThan(Duration.ofMinutes(1));
  }

  private static String corpo(long clienteId, long veiculoId, String descricao, String previsao) {
    return ("{\"clienteId\":%d,\"veiculoId\":%d,\"descricaoProblema\":\"%s\","
            + "\"previsaoEntrega\":\"%s\"}")
        .formatted(clienteId, veiculoId, descricao, previsao);
  }

  private String corpoValido() {
    return corpo(cliente, veiculo, "Freio", hoje().toString());
  }

  private ResultActions abrir(String corpo) throws Exception {
    return mockMvc.perform(
        post(URL).contentType(MediaType.APPLICATION_JSON).content(corpo).with(jwt()));
  }

  private void assertCampoInvalido(String corpo, String campo) throws Exception {
    long antes = total();
    abrir(corpo)
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[?(@.campo == '" + campo + "')]").isNotEmpty());
    assertThat(total()).isEqualTo(antes);
  }

  private long total() {
    return jdbcTemplate.queryForObject("SELECT COUNT(*) FROM ordens_servico", Long.class);
  }

  private long cliente(String nome) {
    jdbcTemplate.update("INSERT INTO clientes (nome) VALUES (?)", nome);
    return jdbcTemplate.queryForObject("SELECT MAX(id) FROM clientes", Long.class);
  }

  private long veiculo(long clienteId, String placa) {
    jdbcTemplate.update(
        "INSERT INTO veiculos (cliente_id, placa, modelo, marca) VALUES (?, ?, 'Gol', 'Marca')",
        clienteId,
        placa);
    return jdbcTemplate.queryForObject("SELECT MAX(id) FROM veiculos", Long.class);
  }
}
