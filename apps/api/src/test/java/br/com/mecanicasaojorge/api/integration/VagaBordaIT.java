package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.sql.Connection;
import java.sql.Statement;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import javax.sql.DataSource;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.logging.LoggingSystem;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Bordas e regressoes das vagas (QA da F48): token assinado de verdade, formato exato da resposta,
 * 415, lock esgotado, toque duplo no mesmo PUT e log em DEBUG. Dados ficticios.
 */
@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.MOCK,
    properties = {
      "logging.level.br.com.mecanicasaojorge=DEBUG",
      "logging.level.org.springframework.web=DEBUG",
      "logging.level.org.hibernate=DEBUG"
    })
@AutoConfigureMockMvc
@Testcontainers
@ExtendWith(OutputCaptureExtension.class)
class VagaBordaIT {

  private static final String PLACA = "QAT4E57";
  private static final long USUARIO = 1;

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
  @Autowired private JwtEncoder jwtEncoder;
  @Autowired private DataSource dataSource;
  @Autowired private ObjectMapper objectMapper;

  private long veiculo;

  /** O nivel do log vale para a JVM inteira: sem restaurar, as classes seguintes rodam em DEBUG. */
  @AfterAll
  static void restaurarNiveisDeLog() {
    LoggingSystem log = LoggingSystem.get(VagaBordaIT.class.getClassLoader());
    log.setLogLevel("br.com.mecanicasaojorge", null);
    log.setLogLevel("org.springframework.web", null);
    log.setLogLevel("org.hibernate", null);
  }

  @BeforeEach
  void setUp() {
    jdbcTemplate.update("UPDATE vagas SET veiculo_id = NULL, ocupada_em = NULL");
    jdbcTemplate.update("DELETE FROM veiculos");
    jdbcTemplate.update("DELETE FROM clientes");
    UsuarioFixture.garantirAtivo(jdbcTemplate, USUARIO);
    jdbcTemplate.update(
        "INSERT INTO clientes (nome, telefone) VALUES ('Bia Exemplo', '11988880000')");
    jdbcTemplate.update(
        "INSERT INTO veiculos (cliente_id, placa, modelo, marca, ano) "
            + "SELECT id, ?, 'Uno', 'Marca', 2015 FROM clientes",
        PLACA);
    veiculo = jdbcTemplate.queryForObject("SELECT id FROM veiculos", Long.class);
  }

  @Test
  void shouldExposeOnlyContractFieldsWhenSpotIsOccupied() throws Exception {
    mockMvc.perform(ocupar(1, token(1))).andExpect(status().isOk());

    String corpo =
        mockMvc
            .perform(listar(token(1)))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

    JsonNode vaga = objectMapper.readTree(corpo).get(0);
    assertThat(vaga.propertyNames())
        .containsExactlyInAnyOrder("id", "numero", "veiculo", "ocupadaDesde");
    assertThat(vaga.get("veiculo").propertyNames())
        .containsExactlyInAnyOrder("id", "modelo", "placa");
  }

  @Test
  void shouldRecordServerNowInUtcWhenClockIsReal() throws Exception {
    Instant antes = Instant.now().truncatedTo(ChronoUnit.MICROS);

    mockMvc.perform(ocupar(1, token(1))).andExpect(status().isOk());

    String gravado =
        jdbcTemplate.queryForObject(
            "SELECT DATE_FORMAT(CONVERT_TZ(ocupada_em, @@session.time_zone, '+00:00'),"
                + " '%Y-%m-%dT%H:%i:%s.%fZ') FROM vagas WHERE id = 1",
            String.class);
    assertThat(Instant.parse(gravado)).isBetween(antes, Instant.now());
  }

  @Test
  void shouldReturn401AndChangeNothingWhenTokenIsExpired() throws Exception {
    for (MockHttpServletRequestBuilder requisicao :
        List.of(
            listar(token(-1)),
            ocupar(1, token(-1)),
            delete("/api/v1/vagas/1/ocupacao").header(HttpHeaders.AUTHORIZATION, token(-1)))) {
      mockMvc.perform(requisicao).andExpect(status().isUnauthorized());
    }

    assertThat(ocupadas()).isZero();
  }

  @Test
  void shouldReturn401WhenUserOfTheTokenIsInactive() throws Exception {
    jdbcTemplate.update("UPDATE usuarios SET ativo = FALSE WHERE id = ?", USUARIO);

    mockMvc.perform(ocupar(1, token(1))).andExpect(status().isUnauthorized());

    assertThat(ocupadas()).isZero();
  }

  @Test
  void shouldReturn415AndChangeNothingWhenBodyIsNotJson() throws Exception {
    mockMvc
        .perform(ocupar(1, token(1)).contentType(MediaType.TEXT_PLAIN))
        .andExpect(status().isUnsupportedMediaType())
        .andExpect(jsonPath("$.codigo").value("TIPO_CONTEUDO_NAO_SUPORTADO"));

    assertThat(ocupadas()).isZero();
  }

  @Test
  void shouldReturn409WhenSpotRowStaysLockedByAnotherTransaction() throws Exception {
    try (Connection outra = dataSource.getConnection();
        Statement comando = outra.createStatement()) {
      outra.setAutoCommit(false);
      comando.executeQuery("SELECT id FROM vagas WHERE id = 1 FOR UPDATE").close();
      try {
        mockMvc
            .perform(ocupar(1, token(1)))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.codigo").value("GRAVACAO_SIMULTANEA"));
      } finally {
        outra.rollback();
      }
    }

    assertThat(ocupadas()).isZero();
  }

  @RepeatedTest(5)
  void shouldReturnSameInstantWhenTheSamePutArrivesTwiceAtOnce() throws Exception {
    CountDownLatch largada = new CountDownLatch(1);
    ExecutorService executor = Executors.newFixedThreadPool(2);
    List<MvcResult> resultados = new ArrayList<>();
    try {
      List<Future<MvcResult>> chamadas = new ArrayList<>();
      for (int i = 0; i < 2; i++) {
        chamadas.add(
            executor.submit(
                () -> {
                  largada.await();
                  return mockMvc.perform(ocupar(1, token(1))).andReturn();
                }));
      }
      largada.countDown();
      for (Future<MvcResult> chamada : chamadas) {
        resultados.add(chamada.get(20, TimeUnit.SECONDS));
      }
    } finally {
      executor.shutdownNow();
    }

    assertThat(resultados).extracting(r -> r.getResponse().getStatus()).containsExactly(200, 200);
    assertThat(instante(resultados.get(0))).isEqualTo(instante(resultados.get(1)));
  }

  @Test
  void shouldNotLogPlateWhenLogLevelIsDebug(CapturedOutput saida) throws Exception {
    mockMvc.perform(ocupar(1, token(1))).andExpect(status().isOk());
    mockMvc.perform(ocupar(2, token(1))).andExpect(status().isConflict());
    mockMvc.perform(listar(token(1))).andExpect(status().isOk());
    mockMvc
        .perform(delete("/api/v1/vagas/1/ocupacao").header(HttpHeaders.AUTHORIZATION, token(1)))
        .andExpect(status().isNoContent());

    assertThat(saida.getAll())
        .contains("vagas.ocupar ", "DEBUG")
        .doesNotContain(PLACA, "Bia Exemplo", "11988880000");
  }

  private String instante(MvcResult resultado) throws Exception {
    return objectMapper
        .readTree(resultado.getResponse().getContentAsString())
        .get("ocupadaDesde")
        .asString();
  }

  private MockHttpServletRequestBuilder listar(String autorizacao) {
    return get("/api/v1/vagas").header(HttpHeaders.AUTHORIZATION, autorizacao);
  }

  private MockHttpServletRequestBuilder ocupar(int vaga, String autorizacao) {
    return put("/api/v1/vagas/{id}/ocupacao", vaga)
        .header(HttpHeaders.AUTHORIZATION, autorizacao)
        .contentType(MediaType.APPLICATION_JSON)
        .content("{\"veiculoId\":" + veiculo + "}");
  }

  private int ocupadas() {
    return jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM vagas WHERE veiculo_id IS NOT NULL", Integer.class);
  }

  private String token(long horasDeValidade) {
    Instant agora = Instant.now();
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .subject(String.valueOf(USUARIO))
            .issuedAt(agora.minus(2, ChronoUnit.HOURS))
            .expiresAt(agora.plus(horasDeValidade, ChronoUnit.HOURS))
            .build();
    return "Bearer "
        + jwtEncoder
            .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
            .getTokenValue();
  }
}
