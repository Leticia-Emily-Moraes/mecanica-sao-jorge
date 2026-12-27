package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.testcontainers.containers.MySQLContainer;

/** US-RES-12 com o servidor MySQL derrubado de verdade (F52). Container proprio. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@DirtiesContext
class ParcelaResumoBancoForaIT {

  private static final String RESUMO = "/api/v1/parcelas/resumo";

  private static final MySQLContainer<?> MYSQL =
      new MySQLContainer<>("mysql:8.4")
          .withDatabaseName("mecanica_sao_jorge_it")
          .withUsername("mecanica_it")
          .withPassword("mecanica_it_password");

  static {
    MYSQL.start();
  }

  @DynamicPropertySource
  static void datasourceProperties(DynamicPropertyRegistry registry) {
    registry.add("spring.datasource.url", MYSQL::getJdbcUrl);
    registry.add("spring.datasource.username", MYSQL::getUsername);
    registry.add("spring.datasource.password", MYSQL::getPassword);
    registry.add("spring.datasource.hikari.connection-timeout", () -> "2000");
    registry.add("jwt.secret", () -> "it-test-secret-nao-usar-em-producao-0123456789");
  }

  @Autowired private MockMvc mockMvc;
  @Autowired private JwtEncoder jwtEncoder;

  @AfterAll
  static void parar() {
    MYSQL.stop();
  }

  @Test
  void shouldReturn500WithoutTotalsWhenDatabaseServerIsDown() throws Exception {
    MYSQL.stop();

    // jwt() pula a autenticacao: a falha acontece no calculo
    esperarErroInterno(mockMvc.perform(get(RESUMO).with(jwt().jwt(t -> t.subject("1")))));
    // token real: a falha acontece na checagem de usuario ativo, e nao pode virar 401
    esperarErroInterno(mockMvc.perform(get(RESUMO).header("Authorization", "Bearer " + token())));
  }

  private static void esperarErroInterno(ResultActions resposta) throws Exception {
    String corpo =
        resposta
            .andExpect(status().isInternalServerError())
            .andReturn()
            .getResponse()
            .getContentAsString();
    assertThat(corpo)
        .contains("\"mensagem\":\"Erro interno inesperado\"")
        .doesNotContain("totalAReceber", "totalEmAtraso", "Exception", "jdbc", "at br.");
  }

  private String token() {
    Instant agora = Instant.now();
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .subject("1")
            .issuedAt(agora)
            .expiresAt(agora.plus(1, ChronoUnit.HOURS))
            .build();
    return jwtEncoder
        .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
        .getTokenValue();
  }
}
