package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.logging.LogLevel;
import org.springframework.boot.logging.LoggingSystem;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.ResultActions;

/**
 * F22 com o log no nivel mais alto: sem dado do cliente e sem valor. So ficam em INFO os loggers do
 * proprio teste (o SQL literal da preparacao e a impressao do MockMvc), que a aplicacao nao usa.
 * Dados ficticios.
 */
@ExtendWith(OutputCaptureExtension.class)
@TestPropertySource(
    properties = {
      "logging.level.root=DEBUG",
      "logging.level.org.hibernate=TRACE",
      "logging.level.org.springframework.jdbc.core.JdbcTemplate=INFO",
      "logging.level.org.springframework.test=INFO"
    })
class PagamentoRegistroLogVerbosoIT extends OrdemServicoItemSuporte {

  /** O nivel do log vale para a JVM inteira: sem restaurar, as classes seguintes rodam em DEBUG. */
  @AfterAll
  static void restaurarNiveisDeLog() {
    LoggingSystem log = LoggingSystem.get(PagamentoRegistroLogVerbosoIT.class.getClassLoader());
    log.setLogLevel(LoggingSystem.ROOT_LOGGER_NAME, LogLevel.INFO);
    log.setLogLevel("org.hibernate", null);
  }

  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM financeiro");
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldKeepPersonalDataAndAmountsOutOfLogsWhenLevelIsVerbose(CapturedOutput saida)
      throws Exception {
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, 1, 1, 9876.54, '2099-12-31')",
        os);
    long parcela = ultimoId("parcelas");

    pagar(parcela, "8765.43").andExpect(status().isCreated());
    pagar(parcela, "7654.32").andExpect(status().isUnprocessableContent());
    pagar(parcela, "6543.219").andExpect(status().isBadRequest());

    assertThat(saida.getAll())
        .contains("DEBUG", "pagamentos.registrar resultado=registrado parcelaId=" + parcela)
        .contains("resultado=recusado motivo=PAGAMENTO_EXCEDE_SALDO")
        .doesNotContain(NOME_CLIENTE, PLACA, "12345678909", "11900000000", "maria@oficina.test")
        .doesNotContain("9876.54", "8765.43", "7654.32", "6543.219", "1111.11");
  }

  private ResultActions pagar(long parcela, String valor)
      throws Exception {
    return enviar(
        post("/api/v1/parcelas/" + parcela + "/pagamentos"),
        "{\"valor\":" + valor + ",\"formaPagamento\":\"PIX\"}");
  }
}
