package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CountDownLatch;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MvcResult;

/** QA da F22: concorrencia, rollback sem orfao, bordas e contrato publicado. Dados ficticios. */
@Import(PagamentoRegistroAceiteIT.Relogio.class)
@ExtendWith(OutputCaptureExtension.class)
class PagamentoRegistroQaIT extends OrdemServicoItemSuporte {

  /** Hoje em Sao Paulo pelo relogio fixo do aceite. */
  private static final String HOJE = "2026-11-12";

  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM financeiro");
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldNeverExceedExpectedAmountWhenManyPartialPaymentsArriveTogether() throws Exception {
    long parcela = parcela();

    List<Integer> respostas =
        juntos(12, "10.00", parcela).stream().map(r -> r.getResponse().getStatus()).toList();

    assertThat(respostas).filteredOn(s -> s == 201).hasSize(10);
    assertThat(respostas).filteredOn(s -> s == 422).hasSize(2);
    assertThat(soma("pagamentos")).isEqualByComparingTo("100.00");
    assertThat(soma("financeiro")).isEqualByComparingTo("100.00");
    assertThat(orfaos()).isZero();
  }

  @Test
  void shouldReturnSequentialStatesWhenTwoConcurrentPaymentsBothFit() throws Exception {
    long parcela = parcela();

    List<MvcResult> respostas = juntos(2, "50.00", parcela);

    assertThat(respostas).extracting(r -> r.getResponse().getStatus()).containsOnly(201);
    String corpos = respostas.stream().map(this::texto).collect(Collectors.joining());
    assertThat(corpos)
        .contains("\"valorPago\":50.00", "\"status\":\"PARCIAL\"")
        .contains("\"valorPago\":100.00", "\"status\":\"PAGO\"");
    assertThat(orfaos()).isZero();
  }

  @Test
  void shouldKeepPendingStateAndAllowRetryWhenFirstEntryFails(CapturedOutput saida)
      throws Exception {
    long parcela = parcela();
    jdbcTemplate.execute(
        "ALTER TABLE financeiro ADD CONSTRAINT ck_qa_falha CHECK (valor <> 87.65)");
    try {
      assertThat(pagar(parcela, "87.65").getResponse().getStatus()).isEqualTo(500);
      assertThat(contar("pagamentos")).isZero();
      assertThat(contar("financeiro")).isZero();
      assertThat(texto(mockMvc.perform(get("/api/v1/parcelas").with(usuario())).andReturn()))
          .contains("\"valorPago\":0.00", "\"saldo\":100.00", "\"status\":\"PENDENTE\"");
      assertThat(saida.getAll()).doesNotContain("87.65", NOME_CLIENTE, PLACA);
    } finally {
      jdbcTemplate.execute("ALTER TABLE financeiro DROP CHECK ck_qa_falha");
    }

    assertThat(pagar(parcela, "87.65").getResponse().getStatus()).isEqualTo(201);
    assertThat(orfaos()).isZero();
  }

  @Test
  void shouldAcceptDateWhenItIsExactlyTodayInSaoPaulo() throws Exception {
    MvcResult resposta =
        enviarPagamento(
            String.valueOf(parcela()),
            "{\"valor\":10.00,\"formaPagamento\":\"PIX\",\"data\":\"" + HOJE + "\"}");

    assertThat(resposta.getResponse().getStatus()).isEqualTo(201);
    assertThat(texto(resposta)).contains("\"data\":\"" + HOJE + "\"");
  }

  @ParameterizedTest
  @ValueSource(strings = {"0", "-1", "abc", "99999999999999999999"})
  void shouldReturn400AndSaveNothingWhenInstallmentIdIsHostile(String id) throws Exception {
    MvcResult resposta = enviarPagamento(id, "{\"valor\":10.00,\"formaPagamento\":\"PIX\"}");

    assertThat(resposta.getResponse().getStatus()).isEqualTo(400);
    assertThat(contar("pagamentos")).isZero();
  }

  @Test
  void shouldPublishResponsesExamplesAndMethodsWhenApiDocsAreRead() throws Exception {
    String contrato = texto(mockMvc.perform(get("/v3/api-docs").with(usuario())).andReturn());

    int inicio = contrato.indexOf("\"/api/v1/parcelas/{id}/pagamentos\"");
    assertThat(inicio).isNotNegative();
    assertThat(contrato.substring(inicio))
        .contains("\"201\"", "\"400\"", "\"401\"", "\"404\"", "\"409\"", "\"422\"")
        .contains("parcela_quitada", "excede_saldo", "forma_invalida", "data_futura");
    assertThat(contrato).contains("[\"DINHEIRO\",\"PIX\",\"CARTAO\",\"BOLETO\"]");
  }

  private List<MvcResult> juntos(int quantos, String valor, long parcela) {
    CountDownLatch largada = new CountDownLatch(1);
    var chamadas =
        IntStream.range(0, quantos)
            .mapToObj(
                i ->
                    CompletableFuture.supplyAsync(
                        () -> {
                          try {
                            largada.await();
                            return pagar(parcela, valor);
                          } catch (Exception e) {
                            throw new IllegalStateException(e);
                          }
                        }))
            .toList();
    largada.countDown();
    return chamadas.stream().map(CompletableFuture::join).toList();
  }

  private MvcResult pagar(long parcela, String valor) throws Exception {
    return enviarPagamento(
        String.valueOf(parcela), "{\"valor\":" + valor + ",\"formaPagamento\":\"PIX\"}");
  }

  private MvcResult enviarPagamento(String id, String corpo) throws Exception {
    return enviar(post("/api/v1/parcelas/" + id + "/pagamentos"), corpo).andReturn();
  }

  private long parcela() {
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, 1, 1, 100.00, '2099-12-31')",
        os);
    return ultimoId("parcelas");
  }

  private BigDecimal soma(String tabela) {
    return jdbcTemplate.queryForObject("SELECT SUM(valor) FROM " + tabela, BigDecimal.class);
  }

  /** Pagamento sem lancamento ou lancamento sem pagamento. */
  private int orfaos() {
    return jdbcTemplate.queryForObject(
        "SELECT (SELECT COUNT(*) FROM pagamentos p LEFT JOIN financeiro f "
            + "ON f.pagamento_id = p.id WHERE f.id IS NULL) "
            + "+ (SELECT COUNT(*) FROM financeiro WHERE pagamento_id IS NULL)",
        Integer.class);
  }

  private String texto(MvcResult resposta) {
    try {
      return resposta.getResponse().getContentAsString(StandardCharsets.UTF_8);
    } catch (java.io.UnsupportedEncodingException e) {
      throw new IllegalStateException(e);
    }
  }
}
