package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.test.web.servlet.ResultActions;

/** Lista de parcelas (F07a) contra MySQL real, com relogio ajustavel. Dados ficticios. */
@Import(ParcelaListagemIT.Relogio.class)
@ExtendWith(OutputCaptureExtension.class)
class ParcelaListagemIT extends OrdemServicoItemSuporte {

  private static final String PARCELAS = "/api/v1/parcelas";

  private static Instant agora;

  @TestConfiguration
  static class Relogio {

    @Bean
    @Primary
    Clock relogioAjustavel() {
      return new Clock() {
        @Override
        public ZoneId getZone() {
          return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zona) {
          return Clock.fixed(agora, zona);
        }

        @Override
        public Instant instant() {
          return agora;
        }
      };
    }
  }

  @BeforeEach
  void fixarHoje() {
    hojeE("2026-11-12");
  }

  /** O suporte nao limpa parcelas nem pagamentos, e a FK impediria apagar as ordens. */
  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldListOpenInstallmentsByDueDateWhenNothingWasPaid() throws Exception {
    long dezembro = parcela("150.00", "2026-12-20");
    long novembro = parcela("100.00", "2026-11-20");

    listar("")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalItens").value(2))
        .andExpect(jsonPath("$.itens[0].id").value(novembro))
        .andExpect(jsonPath("$.itens[0].ordemServicoId").value(os))
        .andExpect(jsonPath("$.itens[0].numeroParcela").value(2))
        .andExpect(jsonPath("$.itens[0].totalParcelas").value(99))
        .andExpect(jsonPath("$.itens[0].vencimento").value("2026-11-20"))
        .andExpect(jsonPath("$.itens[0].status").value("PENDENTE"))
        .andExpect(jsonPath("$.itens[0].valorPago").value(0.0))
        .andExpect(jsonPath("$.itens[0].valorPrevisto").value(100.0))
        .andExpect(jsonPath("$.itens[0].saldo").value(100.0))
        .andExpect(jsonPath("$.itens[1].id").value(dezembro))
        .andExpect(jsonPath("$.itens[1].status").value("PENDENTE"));
  }

  @Test
  void shouldOrderByIdWhenDueDatesAreEqual() throws Exception {
    long primeira = parcela("100.00", "2026-11-20");
    long segunda = parcela("100.00", "2026-11-20");

    listar("")
        .andExpect(jsonPath("$.itens[0].id").value(primeira))
        .andExpect(jsonPath("$.itens[1].id").value(segunda));
  }

  @Test
  void shouldMarkAsOverdueWhenDueDateHasPassed() throws Exception {
    parcela("150.00", "2026-11-10");

    listar("")
        .andExpect(jsonPath("$.itens[0].status").value("ATRASADO"))
        .andExpect(jsonPath("$.itens[0].saldo").value(150.0));
  }

  @Test
  void shouldSumPaymentsWhenInstallmentIsPartiallyPaid() throws Exception {
    long id = parcela("300.00", "2026-12-20");
    pagar(id, "60.00");
    pagar(id, "40.00");

    listar("")
        .andExpect(jsonPath("$.totalItens").value(1))
        .andExpect(jsonPath("$.itens[0].status").value("PARCIAL"))
        .andExpect(jsonPath("$.itens[0].valorPago").value(100.0))
        .andExpect(jsonPath("$.itens[0].saldo").value(200.0));
    listar("?status=PARCIAL").andExpect(jsonPath("$.totalItens").value(1));
    listar("?status=PENDENTE").andExpect(jsonPath("$.totalItens").value(0));
  }

  @Test
  void shouldListAsPaidWhenPaymentsReachOrExceedExpectedValue() throws Exception {
    long exata = parcela("300.00", "2026-11-01");
    long maior = parcela("300.00", "2026-11-02");
    pagar(exata, "300.00");
    pagar(maior, "310.00");

    listar("?status=PAGO")
        .andExpect(jsonPath("$.totalItens").value(2))
        .andExpect(jsonPath("$.itens[0].status").value("PAGO"))
        .andExpect(jsonPath("$.itens[0].saldo").value(0.0))
        .andExpect(jsonPath("$.itens[1].status").value("PAGO"))
        .andExpect(jsonPath("$.itens[1].saldo").value(0.0));
    listar("?status=ATRASADO").andExpect(jsonPath("$.totalItens").value(0));
  }

  @Test
  void shouldHidePaidInstallmentsWhenStatusIsNotInformed() throws Exception {
    pagar(parcela("100.00", "2026-12-20"), "100.00");
    long pendente = parcela("100.00", "2026-12-20");

    listar("")
        .andExpect(jsonPath("$.totalItens").value(1))
        .andExpect(jsonPath("$.itens[0].id").value(pendente));
  }

  @Test
  void shouldKeepOverdueWhenPartiallyPaidInstallmentIsPastDue() throws Exception {
    pagar(parcela("300.00", "2026-11-10"), "100.00");

    listar("?status=ATRASADO")
        .andExpect(jsonPath("$.itens[0].status").value("ATRASADO"))
        .andExpect(jsonPath("$.itens[0].valorPago").value(100.0))
        .andExpect(jsonPath("$.itens[0].saldo").value(200.0));
    listar("?status=PARCIAL").andExpect(jsonPath("$.totalItens").value(0));
  }

  @Test
  void shouldTurnOverdueOnlyOnTheDayAfterDueDate() throws Exception {
    parcela("100.00", "2026-11-12");

    listar("").andExpect(jsonPath("$.itens[0].status").value("PENDENTE"));
    listar("?status=ATRASADO").andExpect(jsonPath("$.totalItens").value(0));

    agora = Instant.parse("2026-11-13T02:59:59Z"); // 23:59:59 do dia 12 em Sao Paulo
    listar("").andExpect(jsonPath("$.itens[0].status").value("PENDENTE"));

    agora = Instant.parse("2026-11-13T03:00:00Z");
    listar("").andExpect(jsonPath("$.itens[0].status").value("ATRASADO"));
    listar("?status=ATRASADO").andExpect(jsonPath("$.totalItens").value(1));
  }

  @Test
  void shouldPaginateFilteredResultWhenStatusIsInformed() throws Exception {
    for (int i = 0; i < 3; i++) {
      parcela("100.00", "2026-11-01");
    }
    for (int i = 0; i < 22; i++) {
      parcela("100.00", "2026-12-01");
    }

    listar("?status=ATRASADO&page=0&size=2")
        .andExpect(jsonPath("$.itens.length()").value(2))
        .andExpect(jsonPath("$.itens[0].status").value("ATRASADO"))
        .andExpect(jsonPath("$.itens[1].status").value("ATRASADO"))
        .andExpect(jsonPath("$.totalItens").value(3))
        .andExpect(jsonPath("$.totalPaginas").value(2));
    listar("").andExpect(jsonPath("$.itens.length()").value(20));
  }

  @ParameterizedTest
  @ValueSource(strings = {"ABERTA", "pago"})
  void shouldReturn400ListingAcceptedValuesWhenStatusIsInvalid(String valor) throws Exception {
    parcela("100.00", "2026-12-20");

    listar("?status=" + valor)
        .andExpect(status().isBadRequest())
        .andExpect(
            jsonPath("$.mensagem")
                .value(
                    "Parametro invalido: status. Valores aceitos: "
                        + "PENDENTE, PARCIAL, PAGO, ATRASADO"))
        .andExpect(jsonPath("$.itens").doesNotExist());
  }

  @ParameterizedTest
  @ValueSource(strings = {"?page=-1", "?size=0", "?size=abc"})
  void shouldReturn400WhenPaginationIsInvalid(String query) throws Exception {
    listar(query).andExpect(status().isBadRequest());
  }

  @Test
  void shouldReturnAtMostOneHundredItemsWhenSizeIsAboveTheCap() throws Exception {
    for (int i = 0; i < 101; i++) {
      parcela("100.00", "2026-12-20");
    }

    listar("?size=500")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.itens.length()").value(100))
        .andExpect(jsonPath("$.tamanho").value(100))
        .andExpect(jsonPath("$.totalItens").value(101));
  }

  @Test
  void shouldReturn401WithoutDataWhenTokenIsMissing() throws Exception {
    parcela("100.00", "2026-12-20");

    mockMvc
        .perform(get(PARCELAS))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.itens").doesNotExist());
  }

  @Test
  void shouldReturnEmptyPageWhenThereIsNoOpenInstallment() throws Exception {
    listar("")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.itens").isEmpty())
        .andExpect(jsonPath("$.totalItens").value(0));
  }

  @Test
  void shouldNotPersistStatusWhenItChangesWithTime() throws Exception {
    long id = parcela("100.00", "2026-11-10");
    hojeE("2026-11-10");
    Map<String, Object> antes = linha(id);

    listar("").andExpect(jsonPath("$.itens[0].status").value("PENDENTE"));
    hojeE("2026-11-11");
    listar("").andExpect(jsonPath("$.itens[0].status").value("ATRASADO"));

    assertThat(linha(id)).isEqualTo(antes).doesNotContainKey("status");
  }

  @Test
  void shouldExposeOnlyCustomerNameAndLogOnlyIdsWhenListing(CapturedOutput saida) throws Exception {
    long id = parcela("100.00", "2026-12-20");

    String corpo =
        listar("")
            .andExpect(jsonPath("$.itens[0].clienteNome").value(NOME_CLIENTE))
            .andReturn()
            .getResponse()
            .getContentAsString();

    assertThat(corpo)
        .doesNotContain("12345678909", "11900000000", "maria@oficina.test", "Rua Ficticia");
    assertThat(saida.getAll())
        .contains("parcelas.listar", "ids=[" + id + "]")
        .doesNotContain(NOME_CLIENTE);
  }

  private static void hojeE(String dia) {
    agora = LocalDate.parse(dia).atTime(15, 0).toInstant(ZoneOffset.UTC);
  }

  private ResultActions listar(String query) throws Exception {
    return mockMvc.perform(get(PARCELAS + query).with(usuario()));
  }

  /** O numero sequencial respeita o indice unico (ordem, numero) da V16. */
  private long parcela(String valor, String vencimento) {
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, ?, 99, ?, ?)",
        os,
        contar("parcelas") + 1,
        new BigDecimal(valor),
        vencimento);
    return ultimoId("parcelas");
  }

  private void pagar(long parcela, String valor) {
    jdbcTemplate.update(
        "INSERT INTO pagamentos (parcela_id, valor, forma_pagamento, data_pagamento) "
            + "VALUES (?, ?, 'PIX', CURRENT_DATE)",
        parcela,
        new BigDecimal(valor));
  }

  private Map<String, Object> linha(long id) {
    List<Map<String, Object>> linhas =
        jdbcTemplate.queryForList("SELECT * FROM parcelas WHERE id = ?", id);
    return linhas.get(0);
  }
}
