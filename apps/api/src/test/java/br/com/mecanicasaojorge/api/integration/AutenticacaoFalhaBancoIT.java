package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Banco fora do ar durante a conferencia do usuario do token (ADR-058, regra 4): 500 no formato
 * padrao em ate 5 s, nunca 200 nem 401 (o 401 derrubaria a sessao no app).
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class AutenticacaoFalhaBancoIT {

  private static final String URL = "/api/v1/ordens-servico";

  @Container
  static final MySQLContainer<?> MYSQL =
      new MySQLContainer<>("mysql:8.4")
          .withDatabaseName("mecanica_sao_jorge_it")
          .withUsername("mecanica_it")
          .withPassword("mecanica_it_password");

  private static TcpProxy proxy;

  @DynamicPropertySource
  static void datasourceProperties(DynamicPropertyRegistry registry) throws IOException {
    proxy = new TcpProxy(MYSQL.getHost(), MYSQL.getFirstMappedPort());
    String urlViaProxy =
        MYSQL
            .getJdbcUrl()
            .replace(
                MYSQL.getHost() + ":" + MYSQL.getFirstMappedPort(), "127.0.0.1:" + proxy.port());
    registry.add("spring.datasource.url", () -> urlViaProxy);
    registry.add("spring.datasource.username", MYSQL::getUsername);
    registry.add("spring.datasource.password", MYSQL::getPassword);
    registry.add("jwt.secret", () -> "it-test-secret-nao-usar-em-producao-0123456789");
  }

  @Autowired private MockMvc mockMvc;
  @Autowired private JdbcTemplate jdbcTemplate;
  @Autowired private JwtEncoder jwtEncoder;

  @AfterAll
  static void fecharProxy() throws IOException {
    proxy.close();
  }

  @Test
  @Timeout(value = 60, threadMode = Timeout.ThreadMode.SEPARATE_THREAD)
  void shouldReturn500InStandardFormatWhenDatabaseIsDownDuringAuthentication() throws Exception {
    String token = tokenDeUsuarioAtivo();
    mockMvc.perform(get(URL).header(HttpHeaders.AUTHORIZATION, token)).andExpect(status().isOk());
    proxy.stop();

    long inicio = System.nanoTime();
    String corpo =
        mockMvc
            .perform(get(URL).header(HttpHeaders.AUTHORIZATION, token))
            .andExpect(status().isInternalServerError())
            .andExpect(jsonPath("$.codigo").value("ERRO_INTERNO"))
            .andExpect(jsonPath("$.mensagem").value("Erro interno inesperado"))
            .andExpect(jsonPath("$.path").value(URL))
            .andReturn()
            .getResponse()
            .getContentAsString();

    assertThat(Duration.ofNanos(System.nanoTime() - inicio)).isLessThan(Duration.ofSeconds(5));
    assertThat(corpo).doesNotContain("jdbc:", "SQL", "at br.com", MYSQL.getPassword());
  }

  private String tokenDeUsuarioAtivo() {
    jdbcTemplate.update(
        "INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES "
            + "('Atendente Exemplo', 'atendente@example.com', 'sem-login', 'FUNCIONARIO')");
    Long id = jdbcTemplate.queryForObject("SELECT MAX(id) FROM usuarios", Long.class);
    Instant agora = Instant.now();
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .subject(String.valueOf(id))
            .issuedAt(agora)
            .expiresAt(agora.plus(1, ChronoUnit.HOURS))
            .build();
    JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
    return "Bearer " + jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
  }
}
