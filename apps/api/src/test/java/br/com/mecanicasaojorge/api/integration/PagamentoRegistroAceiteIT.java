package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CountDownLatch;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

/**
 * Aceite da F22 (registro de pagamento) pela borda HTTP, contra MySQL real. Colunas e nomes de
 * campo seguem os ADR-064 e ADR-065. Dados ficticios.
 */
@Import(PagamentoRegistroAceiteIT.Relogio.class)
class PagamentoRegistroAceiteIT extends OrdemServicoItemSuporte {

  /** 01:00 UTC do dia 13 ainda e dia 12 em Sao Paulo. */
  private static final Instant AGORA = Instant.parse("2026-11-13T01:00:00Z");

  private static final String HOJE = "2026-11-12";

  @TestConfiguration
  static class Relogio {

    @Bean
    @Primary
    Clock relogioFixo() {
      return new Clock() {
        @Override
        public ZoneId getZone() {
          return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zona) {
          return Clock.fixed(AGORA, zona);
        }

        @Override
        public Instant instant() {
          return AGORA;
        }
      };
    }
  }

  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM financeiro");
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldCreateEntryAndReturnStateWhenInstallmentIsPaidInFull() throws Exception {
    long parcela = parcela("2026-12-20");

    MvcResult resposta = pagar(parcela, corpo("100.00", "PIX"));

    assertThat(status(resposta)).isEqualTo(201);
    assertThat(texto(resposta))
        .contains("\"id\"", "\"valor\"", "\"formaPagamento\":\"PIX\"", "\"data\":\"" + HOJE + "\"")
        .contains("\"lancamentoId\"", "\"valorPrevisto\"", "\"valorPago\"", "\"saldo\"")
        .contains("\"status\":\"PAGO\"");
    assertThat(entradas(parcela)).containsExactly(new BigDecimal("100.00"));
  }

  @Test
  void shouldStayPartialWhenPaymentIsLowerThanBalance() throws Exception {
    long parcela = parcela("2026-12-20");

    MvcResult resposta = pagar(parcela, corpo("40.00", "PIX"));

    assertThat(status(resposta)).isEqualTo(201);
    assertThat(texto(resposta)).contains("\"status\":\"PARCIAL\"", "\"saldo\":60.0");
    assertThat(entradas(parcela)).containsExactly(new BigDecimal("40.00"));
  }

  @Test
  void shouldBecomePaidWhenOverdueInstallmentIsFullyPaid() throws Exception {
    long parcela = parcela("2026-11-01");

    MvcResult resposta = pagar(parcela, corpo("100.00", "DINHEIRO"));

    assertThat(status(resposta)).isEqualTo(201);
    assertThat(texto(resposta)).contains("\"status\":\"PAGO\"");
    assertThat(entradas(parcela)).hasSize(1);
  }

  @Test
  void shouldCreateOneEntryPerPaymentWhenInstallmentIsPaidTwice() throws Exception {
    long parcela = parcela("2026-12-20");

    assertThat(status(pagar(parcela, corpo("40.00", "PIX")))).isEqualTo(201);
    MvcResult segunda = pagar(parcela, corpo("60.00", "BOLETO"));

    assertThat(status(segunda)).isEqualTo(201);
    assertThat(texto(segunda)).contains("\"status\":\"PAGO\"");
    assertThat(entradas(parcela)).containsExactly(new BigDecimal("40.00"), new BigDecimal("60.00"));
    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT COUNT(DISTINCT pagamento_id) FROM financeiro", Integer.class))
        .isEqualTo(2);
  }

  @Test
  void shouldPersistNothingWhenFinancialEntryFails() throws Exception {
    long parcela = parcela("2026-12-20");
    assertThat(status(pagar(parcela, corpo("40.00", "PIX")))).isEqualTo(201);
    jdbcTemplate.execute(
        "ALTER TABLE financeiro ADD CONSTRAINT ck_qa_falha CHECK (valor <> 60.00)");
    try {
      MvcResult resposta = pagar(parcela, corpo("60.00", "PIX"));

      assertThat(status(resposta)).isEqualTo(500);
      assertThat(contar("pagamentos")).isEqualTo(1);
      assertThat(contar("financeiro")).isEqualTo(1);
      assertThat(texto(listarParcelas()))
          .contains("\"valorPago\":40.00", "\"saldo\":60.00", "\"status\":\"PARCIAL\"");
    } finally {
      jdbcTemplate.execute("ALTER TABLE financeiro DROP CHECK ck_qa_falha");
    }
  }

  @Test
  void shouldReturn422WhenPaymentExceedsBalanceByOneCent() throws Exception {
    long parcela = parcela("2026-12-20");
    pagar(parcela, corpo("40.00", "PIX"));

    MvcResult resposta = pagar(parcela, corpo("60.01", "PIX"));

    recusado(resposta, 422, "Valor do pagamento excede o saldo da parcela", 1);
  }

  @Test
  void shouldReturn422WhenInstallmentIsAlreadyPaid() throws Exception {
    long parcela = parcela("2026-12-20");
    pagar(parcela, corpo("100.00", "PIX"));

    MvcResult resposta = pagar(parcela, corpo("0.01", "PIX"));

    recusado(resposta, 422, "Parcela já está quitada", 1);
  }

  @Test
  void shouldReturn404WhenInstallmentDoesNotExist() throws Exception {
    MvcResult resposta = pagar(999_999L, corpo("10.00", "PIX"));

    recusado(resposta, 404, "Parcela não encontrada", 0);
  }

  @Test
  void shouldReturn400WhenPaymentMethodIsMissing() throws Exception {
    MvcResult resposta = pagar(parcela("2026-12-20"), "{\"valor\":10.00}");

    recusado(resposta, 400, "Forma de pagamento é obrigatória", 0);
  }

  @ParameterizedTest
  @ValueSource(strings = {"CARTAO_CREDITO", "TRANSFERENCIA", "cheque", "pix"})
  void shouldReturn400WhenPaymentMethodIsUnknown(String forma) throws Exception {
    MvcResult resposta = pagar(parcela("2026-12-20"), corpo("10.00", forma));

    recusado(resposta, 400, "Forma de pagamento inválida", 0);
  }

  @ParameterizedTest
  @ValueSource(strings = {"DINHEIRO", "PIX", "CARTAO", "BOLETO"})
  void shouldAcceptEveryPaymentMethodWhenBalanceIsEnough(String forma) throws Exception {
    MvcResult resposta = pagar(parcela("2026-12-20"), corpo("10.00", forma));

    assertThat(status(resposta)).isEqualTo(201);
    assertThat(texto(resposta)).contains("\"formaPagamento\":\"" + forma + "\"");
    assertThat(jdbcTemplate.queryForObject("SELECT forma_pagamento FROM pagamentos", String.class))
        .isEqualTo(forma);
  }

  @ParameterizedTest
  @ValueSource(strings = {"0", "-1.00"})
  void shouldReturn400WhenValueIsNotPositive(String valor) throws Exception {
    MvcResult resposta = pagar(parcela("2026-12-20"), corpo(valor, "PIX"));

    recusado(resposta, 400, "Valor do pagamento deve ser maior que zero", 0);
  }

  @Test
  void shouldReturn400WhenDateIsInTheFutureInSaoPaulo() throws Exception {
    MvcResult resposta = pagar(parcela("2026-12-20"), corpoComData("10.00", "2026-11-13"));

    recusado(resposta, 400, "Data do pagamento não pode ser futura", 0);
  }

  @Test
  void shouldStoreSaoPauloDateWhenDateIsAbsent() throws Exception {
    MvcResult resposta = pagar(parcela("2026-12-20"), corpo("10.00", "PIX"));

    assertThat(status(resposta)).isEqualTo(201);
    assertThat(dataDe("data_pagamento", "pagamentos")).isEqualTo(LocalDate.parse(HOJE));
    assertThat(dataDe("data_movimento", "financeiro")).isEqualTo(LocalDate.parse(HOJE));
  }

  @Test
  void shouldReturn400WhenValueHasMoreThanTwoDecimals() throws Exception {
    MvcResult resposta = pagar(parcela("2026-12-20"), corpo("10.005", "PIX"));

    recusado(resposta, 400, "valor", 0);
  }

  @ParameterizedTest
  @ValueSource(strings = {"", "Bearer token-invalido"})
  void shouldReturn401WhenTokenIsMissingOrInvalid(String autorizacao) throws Exception {
    var requisicao =
        post("/api/v1/parcelas/" + parcela("2026-12-20") + "/pagamentos")
            .contentType(MediaType.APPLICATION_JSON)
            .content(corpo("10.00", "PIX"));
    if (!autorizacao.isEmpty()) {
      requisicao.header("Authorization", autorizacao);
    }

    MvcResult resposta = mockMvc.perform(requisicao).andReturn();

    assertThat(status(resposta)).isEqualTo(401);
    assertThat(contar("pagamentos")).isZero();
  }

  @Test
  void shouldAcceptOnlyOnePaymentWhenTwoConcurrentOnesExceedBalance() throws Exception {
    for (int rodada = 0; rodada < 5; rodada++) {
      long parcela = parcela("2026-12-20");
      CountDownLatch largada = new CountDownLatch(1);
      var primeira = CompletableFuture.supplyAsync(() -> pagarApos(largada, parcela));
      var segunda = CompletableFuture.supplyAsync(() -> pagarApos(largada, parcela));
      largada.countDown();

      assertThat(List.of(primeira.get(), segunda.get())).containsExactlyInAnyOrder(201, 422);
      assertThat(entradas(parcela)).containsExactly(new BigDecimal("60.00"));
    }
  }

  private int pagarApos(CountDownLatch largada, long parcela) {
    try {
      largada.await();
      return status(pagar(parcela, corpo("60.00", "PIX")));
    } catch (Exception e) {
      throw new IllegalStateException(e);
    }
  }

  private MvcResult listarParcelas() throws Exception {
    return mockMvc.perform(get("/api/v1/parcelas").with(usuario())).andReturn();
  }

  private MvcResult pagar(long parcela, String corpo) throws Exception {
    return enviar(post("/api/v1/parcelas/" + parcela + "/pagamentos"), corpo).andReturn();
  }

  private void recusado(MvcResult resposta, int status, String trecho, int pagamentos)
      throws Exception {
    assertThat(status(resposta)).isEqualTo(status);
    assertThat(texto(resposta)).contains(trecho).doesNotContain(NOME_CLIENTE);
    assertThat(contar("pagamentos")).isEqualTo(pagamentos);
    assertThat(contar("financeiro")).isEqualTo(pagamentos);
  }

  private static int status(MvcResult resposta) {
    return resposta.getResponse().getStatus();
  }

  private static String texto(MvcResult resposta) throws Exception {
    return resposta.getResponse().getContentAsString(StandardCharsets.UTF_8);
  }

  private static String corpo(String valor, String forma) {
    return "{\"valor\":%s,\"formaPagamento\":\"%s\"}".formatted(valor, forma);
  }

  private static String corpoComData(String valor, String data) {
    return "{\"valor\":%s,\"formaPagamento\":\"PIX\",\"data\":\"%s\"}".formatted(valor, data);
  }

  /** Parcela de 100,00; o numero sequencial respeita o indice unico da V16. */
  private long parcela(String vencimento) {
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, ?, 99, 100.00, ?)",
        os,
        contar("parcelas") + 1,
        vencimento);
    return ultimoId("parcelas");
  }

  private List<BigDecimal> entradas(long parcela) {
    return jdbcTemplate.queryForList(
        "SELECT f.valor FROM financeiro f JOIN pagamentos p ON p.id = f.pagamento_id "
            + "WHERE p.parcela_id = ? AND f.tipo = 'ENTRADA' ORDER BY f.id",
        BigDecimal.class,
        parcela);
  }

  private LocalDate dataDe(String coluna, String tabela) {
    return jdbcTemplate.queryForObject("SELECT " + coluna + " FROM " + tabela, LocalDate.class);
  }
}
