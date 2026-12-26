package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;

import com.jayway.jsonpath.JsonPath;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/** Fluxo critico da F31 por HTTP real: login, recebimento e conferencia no periodo. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class FinanceiroListagemE2eIT extends OrdemServicoItemSuporte {

  @LocalServerPort int porta;

  private final HttpClient http = HttpClient.newHttpClient();

  @BeforeEach
  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM financeiro");
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldShowPaymentInPeriodWhenUserLogsInAndReceivesInstallment() throws Exception {
    jdbcTemplate.update(
        "INSERT INTO usuarios (nome, email, senha_hash, perfil) "
            + "VALUES ('Teste', 'e2e@oficina.test', ?, 'FUNCIONARIO')",
        new BCryptPasswordEncoder().encode("senha-ficticia-123"));
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, 1, 1, 1250.50, '2099-12-31')",
        os);
    long parcela = ultimoId("parcelas");
    String login =
        enviarPost(
                "/api/v1/auth/login",
                "{\"email\":\"e2e@oficina.test\",\"senha\":\"senha-ficticia-123\"}",
                null)
            .body();
    String token = JsonPath.read(login, "$.token");

    var pagamento =
        enviarPost(
            "/api/v1/parcelas/" + parcela + "/pagamentos",
            "{\"valor\":1250.50,\"formaPagamento\":\"PIX\",\"data\":\"2026-11-12\"}",
            token);
    var lista = buscar("/api/v1/financeiro?dataInicio=2026-11-12&dataFim=2026-11-12", token);
    var invalida = buscar("/api/v1/financeiro?dataInicio=01%2F11%2F2026", token);
    var semToken = buscar("/api/v1/financeiro", null);

    assertThat(pagamento.statusCode()).isEqualTo(201);
    assertThat(lista.statusCode()).isEqualTo(200);
    assertThat(lista.body())
        .contains("\"totalItens\":1", "\"valor\":1250.50", "\"data\":\"2026-11-12\"", NOME_CLIENTE);
    assertThat(invalida.statusCode()).isEqualTo(400);
    assertThat(invalida.body()).contains("Parâmetro dataInicio inválido");
    assertThat(semToken.statusCode()).isEqualTo(401);
    assertThat(semToken.body()).doesNotContain("itens", NOME_CLIENTE);
  }

  private HttpResponse<String> buscar(String caminho, String token)
      throws IOException, InterruptedException {
    return enviarHttp(requisicao(caminho, token).GET());
  }

  private HttpResponse<String> enviarPost(String caminho, String corpo, String token)
      throws IOException, InterruptedException {
    return enviarHttp(
        requisicao(caminho, token)
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(corpo)));
  }

  private HttpRequest.Builder requisicao(String caminho, String token) {
    HttpRequest.Builder builder =
        HttpRequest.newBuilder(URI.create("http://localhost:" + porta + caminho));
    return token == null ? builder : builder.header("Authorization", "Bearer " + token);
  }

  private HttpResponse<String> enviarHttp(HttpRequest.Builder builder)
      throws IOException, InterruptedException {
    return http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
  }
}
