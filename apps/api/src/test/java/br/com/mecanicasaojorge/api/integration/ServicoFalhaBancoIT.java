package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.io.IOException;
import java.time.Duration;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * US-SRV-06a e 06b: com o banco fora do ar (conexão recusada) a API responde 500 em até 5 s e volta
 * a responder 200 quando o banco volta, sem reiniciar (ADR-046). O "banco fora" é um proxy TCP na
 * frente do MySQL real, que recusa conexões enquanto está parado.
 *
 * <p>Não cobre banco congelado (socket aberto sem resposta): sem {@code socketTimeout} a consulta
 * já em andamento não tem teto, risco residual registrado no ADR-046.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class ServicoFalhaBancoIT {

  private static final String URL = "/api/v1/servicos";
  private static final Duration LIMITE_RESPOSTA = Duration.ofSeconds(5);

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
    // O proxy escuta em 127.0.0.1; trocar so a porta mantinha o host do contêiner, que fora do
    // host local (Testcontainers com host.docker.internal) recusa a conexão.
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

  @AfterAll
  static void fecharProxy() throws IOException {
    proxy.close();
  }

  @Test
  @Timeout(value = 60, threadMode = Timeout.ThreadMode.SEPARATE_THREAD)
  void shouldRespondInternalErrorWithinLimitAndRecoverWhenDatabaseComesBack() throws Exception {
    mockMvc.perform(get(URL).with(jwt())).andExpect(status().isOk());
    proxy.stop();

    long inicio = System.nanoTime();
    String corpo =
        mockMvc
            .perform(get(URL).with(jwt()))
            .andExpect(status().isInternalServerError())
            .andExpect(jsonPath("$.status").value(500))
            .andExpect(jsonPath("$.mensagem").value("Erro interno inesperado"))
            .andReturn()
            .getResponse()
            .getContentAsString();
    Duration duracao = Duration.ofNanos(System.nanoTime() - inicio);

    assertThat(duracao).isLessThan(LIMITE_RESPOSTA);
    assertThat(corpo)
        .doesNotContain("jdbc:")
        .doesNotContain(MYSQL.getPassword())
        .doesNotContain("SQL")
        .doesNotContain("at br.com");

    proxy.start();
    assertThat(statusAteVoltar()).isEqualTo(200);
  }

  /** O pool pode levar alguns segundos para recompor as conexões: tenta por até 15 s. */
  private int statusAteVoltar() throws Exception {
    long limite = System.nanoTime() + Duration.ofSeconds(15).toNanos();
    int resposta;
    do {
      resposta = mockMvc.perform(get(URL).with(jwt())).andReturn().getResponse().getStatus();
      if (resposta != 200) {
        Thread.sleep(500);
      }
    } while (resposta != 200 && System.nanoTime() < limite);
    return resposta;
  }
}
