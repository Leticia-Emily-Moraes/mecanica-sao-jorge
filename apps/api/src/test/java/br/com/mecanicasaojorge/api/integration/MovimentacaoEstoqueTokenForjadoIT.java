package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * US-CAT-39 (F16): POST e GET de movimentacoes com token realmente forjado, passando pelo
 * decodificador JWT real (os outros ITs usam o post-processor {@code jwt()}, que pula a validacao).
 * Contra MySQL real; nada pode ser gravado. Dados ficticios.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class MovimentacaoEstoqueTokenForjadoIT {

  private static final String ISSUER = "mecanica-sao-jorge-api";
  private static final String CORPO = "{\"tipo\":\"SAIDA\",\"quantidade\":4,\"motivo\":\"teste\"}";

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

  private long pecaId;

  @BeforeEach
  void setUp() {
    jdbcTemplate.update("DELETE FROM movimentacoes_estoque");
    jdbcTemplate.update("DELETE FROM pecas");
    jdbcTemplate.update("DELETE FROM usuarios");
    jdbcTemplate.update(
        "INSERT INTO usuarios (id, nome, email, senha_hash, perfil) VALUES "
            + "(1, 'Ana Ficticia', 'ana@oficina.test', 'x', 'FUNCIONARIO')");
    jdbcTemplate.update(
        "INSERT INTO pecas (nome, codigo, custo, preco_venda, quantidade_estoque, estoque_minimo, "
            + "ativo) VALUES ('Filtro', 'FO-T', 10.00, 20.00, 10, 5, TRUE)");
    pecaId = jdbcTemplate.queryForObject("SELECT id FROM pecas WHERE codigo = 'FO-T'", Long.class);
  }

  @ParameterizedTest
  @ValueSource(strings = {"expirado", "outraChave", "algNone", "payloadAdulterado", "malformado"})
  void shouldReturn401AndWriteNothingWhenTokenIsForgedOnPostAndGet(String tipo) throws Exception {
    String autorizacao = forjar(tipo);
    String rota = "/api/v1/pecas/" + pecaId + "/movimentacoes";

    mockMvc
        .perform(
            post(rota)
                .contentType(MediaType.APPLICATION_JSON)
                .content(CORPO)
                .header(HttpHeaders.AUTHORIZATION, autorizacao))
        .andExpect(status().isUnauthorized());
    mockMvc
        .perform(get(rota).header(HttpHeaders.AUTHORIZATION, autorizacao))
        .andExpect(status().isUnauthorized());

    assertThat(
            jdbcTemplate.queryForObject("SELECT COUNT(*) FROM movimentacoes_estoque", Long.class))
        .isZero();
    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT quantidade_estoque FROM pecas WHERE id = ?", Integer.class, pecaId))
        .isEqualTo(10);
  }

  private String forjar(String tipo) {
    Instant futuro = Instant.now().plus(1, ChronoUnit.HOURS);
    return switch (tipo) {
      case "expirado" ->
          assinar(
              jwtEncoder,
              Instant.now().minus(8, ChronoUnit.DAYS),
              Instant.now().minus(1, ChronoUnit.DAYS));
      case "outraChave" -> assinar(encoderComOutraChave(), futuro.minusSeconds(60), futuro);
      case "algNone" ->
          "Bearer "
              + base64Url("{\"alg\":\"none\",\"typ\":\"JWT\"}")
              + "."
              + base64Url(payload("1", futuro))
              + ".";
      case "payloadAdulterado" -> {
        String[] partes =
            assinar(jwtEncoder, futuro.minusSeconds(60), futuro)
                .substring("Bearer ".length())
                .split("\\.");
        yield "Bearer " + partes[0] + "." + base64Url(payload("999", futuro)) + "." + partes[2];
      }
      case "malformado" -> "Bearer isto-nao-e-um-jwt";
      default -> throw new IllegalArgumentException(tipo);
    };
  }

  private static NimbusJwtEncoder encoderComOutraChave() {
    byte[] outra =
        "outra-chave-qualquer-com-mais-de-32-bytes-9876543210".getBytes(StandardCharsets.UTF_8);
    return new NimbusJwtEncoder(new ImmutableSecret<>(new SecretKeySpec(outra, "HmacSHA256")));
  }

  private static String assinar(JwtEncoder encoder, Instant emitidoEm, Instant expiraEm) {
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .issuer(ISSUER)
            .issuedAt(emitidoEm)
            .expiresAt(expiraEm)
            .subject("1")
            .build();
    return "Bearer "
        + encoder
            .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
            .getTokenValue();
  }

  private static String payload(String subject, Instant expiraEm) {
    return "{\"iss\":\""
        + ISSUER
        + "\",\"sub\":\""
        + subject
        + "\",\"iat\":"
        + Instant.now().getEpochSecond()
        + ",\"exp\":"
        + expiraEm.getEpochSecond()
        + "}";
  }

  private static String base64Url(String texto) {
    return Base64.getUrlEncoder()
        .withoutPadding()
        .encodeToString(texto.getBytes(StandardCharsets.UTF_8));
  }
}
