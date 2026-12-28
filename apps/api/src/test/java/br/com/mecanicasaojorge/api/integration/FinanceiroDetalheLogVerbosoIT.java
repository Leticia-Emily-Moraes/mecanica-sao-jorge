package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.logging.LogLevel;
import org.springframework.boot.logging.LoggingSystem;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

/** QA da F23: leitura do detalhe com o log no nivel mais alto. Dados ficticios. */
@ExtendWith(OutputCaptureExtension.class)
class FinanceiroDetalheLogVerbosoIT extends OrdemServicoItemSuporte {

  private static final String DESCRICAO = "Aluguel do Fulano Ficticio";

  /** Ligado em execucao: o contexto e reaproveitado e nao reaplica propriedades de log. */
  @BeforeEach
  void ligarLogVerboso() {
    LoggingSystem log = sistemaDeLog();
    log.setLogLevel(LoggingSystem.ROOT_LOGGER_NAME, LogLevel.DEBUG);
    log.setLogLevel("org.hibernate", LogLevel.TRACE);
    log.setLogLevel("org.springframework.jdbc.core.JdbcTemplate", LogLevel.INFO);
    log.setLogLevel("org.springframework.test", LogLevel.INFO);
  }

  /** O nivel do log vale para a JVM inteira: restaurar para as classes seguintes. */
  @AfterAll
  static void restaurarNiveisDeLog() {
    LoggingSystem log = sistemaDeLog();
    log.setLogLevel(LoggingSystem.ROOT_LOGGER_NAME, LogLevel.INFO);
    log.setLogLevel("org.hibernate", null);
    log.setLogLevel("org.springframework.jdbc.core.JdbcTemplate", null);
    log.setLogLevel("org.springframework.test", null);
  }

  private static LoggingSystem sistemaDeLog() {
    return LoggingSystem.get(FinanceiroDetalheLogVerbosoIT.class.getClassLoader());
  }

  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM financeiro");
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  /** F31: a listagem traz o nome do cliente, que nao pode chegar ao log nem em DEBUG. */
  @Test
  void shouldKeepClientNameOutOfLogsWhenListingAtVerboseLevel(CapturedOutput saida)
      throws Exception {
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, 1, 1, 8765.43, '2099-12-31')",
        os);
    jdbcTemplate.update(
        "INSERT INTO pagamentos (parcela_id, valor, forma_pagamento, data_pagamento) "
            + "VALUES (?, 8765.43, 'PIX', '2026-11-05')",
        ultimoId("parcelas"));
    jdbcTemplate.update(
        "INSERT INTO financeiro (tipo, valor, data_movimento, ordem_id, pagamento_id) "
            + "VALUES ('ENTRADA', 8765.43, '2026-11-05', ?, ?)",
        os,
        ultimoId("pagamentos"));
    int antes = saida.getAll().length();

    mockMvc
        .perform(get("/api/v1/financeiro").with(usuario()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.itens[0].clienteNome").value(NOME_CLIENTE));

    assertThat(saida.getAll().substring(antes))
        .contains("DEBUG", "financeiro.listar dataInicio=null dataFim=null tipo=null itens=1")
        .doesNotContain(NOME_CLIENTE, "8765.43");
  }

  @Test
  void shouldKeepDescriptionAndAmountOutOfLogsWhenLevelIsVerbose(CapturedOutput saida)
      throws Exception {
    jdbcTemplate.update(
        "INSERT INTO financeiro (tipo, valor, data_movimento, descricao) "
            + "VALUES ('SAIDA', 8765.43, '2026-11-05', ?)",
        DESCRICAO);
    long lancamento = ultimoId("financeiro");

    mockMvc
        .perform(get("/api/v1/financeiro/" + lancamento).with(usuario()))
        .andExpect(status().isOk());

    assertThat(saida.getAll())
        .contains("DEBUG", "financeiro.detalhar lancamentoId=" + lancamento + " status=200")
        .doesNotContain(DESCRICAO, "8765.43");
  }
}
