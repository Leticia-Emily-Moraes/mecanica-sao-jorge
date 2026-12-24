package br.com.mecanicasaojorge.api.integration;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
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
 * US-SRV-05 com token real (QA): o IT de fluxos criticos usa jwt() simulado, que pula a validacao
 * da assinatura. Aqui o token passa pelo decoder de verdade: valido responde 200; expirado,
 * assinado com outra chave e sem esquema Bearer respondem 401 sem corpo de dado.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class ServicoTokenRealIT {

  private static final String URL = "/api/v1/servicos";
  private static final String SEGREDO = "it-test-secret-nao-usar-em-producao-0123456789";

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
    registry.add("jwt.secret", () -> SEGREDO);
  }

  @Autowired private MockMvc mockMvc;
  @Autowired private JwtEncoder jwtEncoder;
  @Autowired private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

  @Test
  void shouldReturnOkWhenTokenIsSignedWithServerKeyAndNotExpired() throws Exception {
    UsuarioFixture.garantirAtivo(jdbcTemplate, 1);

    mockMvc
        .perform(get(URL).header("Authorization", "Bearer " + token(jwtEncoder, 1)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.itens").isArray());
  }

  @Test
  void shouldReturnUnauthorizedWhenTokenIsExpired() throws Exception {
    mockMvc
        .perform(get(URL).header("Authorization", "Bearer " + token(jwtEncoder, -1)))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.itens").doesNotExist());
  }

  @Test
  void shouldReturnUnauthorizedWhenTokenIsSignedWithAnotherKey() throws Exception {
    byte[] outra = "outra-chave-qualquer-0123456789-0123456789".getBytes(StandardCharsets.UTF_8);
    JwtEncoder outroEncoder =
        new NimbusJwtEncoder(new ImmutableSecret<>(new SecretKeySpec(outra, "HmacSHA256")));

    mockMvc
        .perform(get(URL).header("Authorization", "Bearer " + token(outroEncoder, 1)))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.itens").doesNotExist());
  }

  @Test
  void shouldReturnUnauthorizedWhenHeaderHasNoBearerScheme() throws Exception {
    mockMvc
        .perform(get(URL).header("Authorization", token(jwtEncoder, 1)))
        .andExpect(status().isUnauthorized());
    mockMvc
        .perform(get(URL).header("Authorization", "Bearer lixo.que.nao.e.jwt"))
        .andExpect(status().isUnauthorized());
  }

  private static String token(JwtEncoder encoder, long horasDeValidade) {
    Instant agora = Instant.now();
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .subject("1")
            .issuedAt(agora.minus(2, ChronoUnit.HOURS))
            .expiresAt(agora.plus(horasDeValidade, ChronoUnit.HOURS))
            .build();
    return encoder
        .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
        .getTokenValue();
  }
}
