package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.jayway.jsonpath.JsonPath;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import jakarta.persistence.EntityManagerFactory;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import javax.crypto.spec.SecretKeySpec;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Autenticacao de GET /api/v1/ordens-servico com o decodificador real (sem o post-processor {@code
 * jwt()}, que o pula): token do login real, usuario desativado e token forjado (US-OS-LST-10,
 * ADR-058). Nomes, placa, e-mail e senha sao ficticios.
 */
@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.MOCK,
    properties = "spring.jpa.properties.hibernate.generate_statistics=true")
@AutoConfigureMockMvc
@Testcontainers
class OrdemServicoListagemSegurancaIT {

  private static final String URL = "/api/v1/ordens-servico";
  private static final String EMAIL = "atendente@example.com";
  private static final String SENHA = "senha-ficticia-de-teste";
  private static final String NOME_CLIENTE = "Ana Exemplo";
  private static final String PLACA = "ABC1D23";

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
  @Autowired private PasswordEncoder passwordEncoder;
  @Autowired private EntityManagerFactory entityManagerFactory;

  private final ListAppender<ILoggingEvent> logs = new ListAppender<>();
  private final Logger rootLogger = (Logger) LoggerFactory.getLogger(Logger.ROOT_LOGGER_NAME);
  private long usuarioId;

  @BeforeEach
  void preparar() {
    jdbcTemplate.update("DELETE FROM ordens_servico");
    jdbcTemplate.update("DELETE FROM veiculos");
    jdbcTemplate.update("DELETE FROM clientes");
    jdbcTemplate.update("DELETE FROM usuarios");
    jdbcTemplate.update(
        "INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES "
            + "('Atendente Exemplo', ?, ?, 'FUNCIONARIO')",
        EMAIL,
        passwordEncoder.encode(SENHA));
    usuarioId = jdbcTemplate.queryForObject("SELECT MAX(id) FROM usuarios", Long.class);
    jdbcTemplate.update("INSERT INTO clientes (nome) VALUES (?)", NOME_CLIENTE);
    long clienteId = jdbcTemplate.queryForObject("SELECT MAX(id) FROM clientes", Long.class);
    jdbcTemplate.update(
        "INSERT INTO veiculos (cliente_id, placa, modelo, marca) VALUES (?, ?, 'Uno', 'Marca')",
        clienteId,
        PLACA);
    long veiculoId = jdbcTemplate.queryForObject("SELECT MAX(id) FROM veiculos", Long.class);
    jdbcTemplate.update(
        "INSERT INTO ordens_servico (cliente_id, veiculo_id, status) VALUES (?, ?, 'ABERTA')",
        clienteId,
        veiculoId);
    logs.start();
    rootLogger.addAppender(logs);
  }

  @AfterEach
  void soltarLogs() {
    rootLogger.detachAppender(logs);
    logs.stop();
    logs.list.clear();
  }

  /** ADR-058: o criterio pedido na revisao humana (achado A1). */
  @Test
  void shouldReturn401ForTheSameTokenWhenUserIsDeactivatedAfterLogin() throws Exception {
    String token = login();
    listar(token).andExpect(status().isOk()).andExpect(jsonPath("$.totalItens").value(1));

    jdbcTemplate.update("UPDATE usuarios SET ativo = FALSE WHERE id = ?", usuarioId);

    esperarRecusa(listar(token));
    esperarRecusa(
        mockMvc.perform(get("/api/v1/clientes").header(HttpHeaders.AUTHORIZATION, token)));
    assertThat(logs.list)
        .noneMatch(e -> e.getFormattedMessage().contains(token.substring("Bearer ".length())));

    jdbcTemplate.update("UPDATE usuarios SET ativo = TRUE WHERE id = ?", usuarioId);
    listar(token).andExpect(status().isOk());
  }

  @ParameterizedTest
  @NullSource
  @ValueSource(strings = {"999999", "abc", ""})
  void shouldReturn401WhenTokenSubjectIsNotAnExistingUser(String subject) throws Exception {
    esperarRecusa(listar(assinar(jwtEncoder, subject, Instant.now().plus(1, ChronoUnit.HOURS))));
  }

  @ParameterizedTest
  @ValueSource(strings = {"expirado", "outraChave", "algNone", "payloadAdulterado"})
  void shouldReturn401WithoutQueryingDatabaseWhenTokenIsForgedOrExpired(String tipo)
      throws Exception {
    String token = forjar(tipo);
    Statistics estatisticas = estatisticas();

    esperarRecusa(listar(token));

    assertThat(estatisticas.getPrepareStatementCount()).isZero();
  }

  /** ADR-058, fator F2: uma consulta a mais (usuario) alem das duas da listagem. */
  @Test
  void shouldRunOnlyOneExtraStatementWhenTokenIsValid() throws Exception {
    String token = login();
    Statistics estatisticas = estatisticas();
    mockMvc.perform(get(URL).with(jwt())).andExpect(status().isOk());
    long semDecodificador = estatisticas.getPrepareStatementCount();
    estatisticas.clear();

    listar(token).andExpect(status().isOk());

    assertThat(estatisticas.getPrepareStatementCount()).isEqualTo(semDecodificador + 1);
    // OS, cliente e veiculo: o usuario e conferido sem carregar a entidade (nem senha_hash).
    assertThat(estatisticas.getEntityLoadCount()).isEqualTo(3);
  }

  private Statistics estatisticas() {
    Statistics estatisticas = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
    estatisticas.clear();
    return estatisticas;
  }

  private String login() throws Exception {
    String json =
        mockMvc
            .perform(
                post("/api/v1/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"email\":\"%s\",\"senha\":\"%s\"}".formatted(EMAIL, SENHA)))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();
    return "Bearer " + JsonPath.<String>read(json, "$.token");
  }

  private ResultActions listar(String token) throws Exception {
    return mockMvc.perform(get(URL).header(HttpHeaders.AUTHORIZATION, token));
  }

  private void esperarRecusa(ResultActions resposta) throws Exception {
    String corpo =
        resposta
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.codigo").value("NAO_AUTENTICADO"))
            .andExpect(jsonPath("$.mensagem").value("Nao autenticado"))
            .andExpect(jsonPath("$.itens").doesNotExist())
            .andReturn()
            .getResponse()
            .getContentAsString();
    assertThat(corpo).doesNotContain(NOME_CLIENTE, PLACA);
  }

  private String forjar(String tipo) throws Exception {
    Instant futuro = Instant.now().plus(1, ChronoUnit.HOURS);
    String subject = String.valueOf(usuarioId);
    return switch (tipo) {
      case "expirado" -> assinar(jwtEncoder, subject, Instant.now().minus(2, ChronoUnit.MINUTES));
      case "outraChave" -> assinar(encoderComOutraChave(), subject, futuro);
      case "algNone" ->
          "Bearer "
              + base64Url("{\"alg\":\"none\"}")
              + "."
              + base64Url("{\"sub\":\"%s\",\"exp\":%d}".formatted(subject, futuro.getEpochSecond()))
              + ".";
      case "payloadAdulterado" -> {
        String[] partes = assinar(jwtEncoder, subject, futuro).split("\\.");
        String payload =
            base64Url("{\"sub\":\"999999\",\"exp\":%d}".formatted(futuro.getEpochSecond()));
        yield partes[0] + "." + payload + "." + partes[2];
      }
      default -> throw new IllegalArgumentException(tipo);
    };
  }

  private static String assinar(JwtEncoder encoder, String subject, Instant expiraEm) {
    JwtClaimsSet.Builder claims =
        JwtClaimsSet.builder().issuedAt(expiraEm.minus(1, ChronoUnit.HOURS)).expiresAt(expiraEm);
    if (subject != null) {
      claims.subject(subject);
    }
    JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
    return "Bearer "
        + encoder.encode(JwtEncoderParameters.from(header, claims.build())).getTokenValue();
  }

  private static JwtEncoder encoderComOutraChave() {
    byte[] outra =
        "outra-chave-qualquer-com-mais-de-32-bytes-9876543210".getBytes(StandardCharsets.UTF_8);
    return new NimbusJwtEncoder(new ImmutableSecret<>(new SecretKeySpec(outra, "HmacSHA256")));
  }

  private static String base64Url(String texto) {
    return Base64.getUrlEncoder()
        .withoutPadding()
        .encodeToString(texto.getBytes(StandardCharsets.UTF_8));
  }
}
