package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import br.com.mecanicasaojorge.api.entity.Pagamento;
import br.com.mecanicasaojorge.api.service.FinanceiroService;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.PreparedStatement;
import javax.sql.DataSource;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.IllegalTransactionStateException;

/** Bordas da F22: entrada hostil, lock preso e transacao obrigatoria. Dados ficticios. */
class PagamentoRegistroBordaIT extends OrdemServicoItemSuporte {

  @Autowired DataSource dataSource;
  @Autowired FinanceiroService financeiroService;

  private long parcela;

  @BeforeEach
  void criarParcela() {
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, 1, 1, 100.00, '2099-12-31')",
        os);
    parcela = ultimoId("parcelas");
  }

  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM financeiro");
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @ParameterizedTest
  @ValueSource(
      strings = {
        "\"\"",
        "\"  \"",
        "\"24/12/2025\"",
        "\"2025-12-24T10:00:00\"",
        "\"2025-02-30\"",
        "\"0999-12-31\"",
        "20251224",
        "[2025,12,24]",
        "true"
      })
  void shouldReturn400AndSaveNothingWhenDateIsMalformed(String data) throws Exception {
    MvcResult resposta =
        pagar("{\"valor\":10.00,\"formaPagamento\":\"PIX\",\"data\":" + data + "}");

    recusado(resposta, "\"codigo\":\"CORPO_INVALIDO\"");
  }

  @Test
  void shouldAcceptNullDateAsToday() throws Exception {
    MvcResult resposta = pagar("{\"valor\":10.00,\"formaPagamento\":\"PIX\",\"data\":null}");

    assertThat(resposta.getResponse().getStatus()).isEqualTo(201);
  }

  @ParameterizedTest
  @ValueSource(strings = {"10.000", "123456789.00", "1e20"})
  void shouldReturn400OnValueFieldWhenDigitsAreOutOfRange(String valor) throws Exception {
    MvcResult resposta = pagar("{\"valor\":" + valor + ",\"formaPagamento\":\"PIX\"}");

    recusado(resposta, "\"campo\":\"valor\"");
  }

  @ParameterizedTest
  @ValueSource(strings = {"\"10.00\"", "null", "true", "{}"})
  void shouldReturn400OnValueFieldWhenValueIsNotANumber(String valor) throws Exception {
    MvcResult resposta = pagar("{\"valor\":" + valor + ",\"formaPagamento\":\"PIX\"}");

    recusado(resposta, "Informe um valor válido");
  }

  @ParameterizedTest
  @ValueSource(strings = {"1", "true", "[\"PIX\"]", "\"\"", "\" PIX \""})
  void shouldSayInvalidMethodWhenItIsNotAnExactText(String forma) throws Exception {
    MvcResult resposta = pagar("{\"valor\":10.00,\"formaPagamento\":" + forma + "}");

    recusado(resposta, "Forma de pagamento inválida");
  }

  @Test
  void shouldNameTheFieldWhenMethodIsNull() throws Exception {
    MvcResult resposta = pagar("{\"valor\":10.00,\"formaPagamento\":null}");

    recusado(resposta, "\"campo\":\"formaPagamento\"");
    assertThat(texto(resposta)).contains("Forma de pagamento é obrigatória");
  }

  @Test
  void shouldAcceptSnakeCaseAliasForPaymentMethod() throws Exception {
    MvcResult resposta = pagar("{\"valor\":10.00,\"forma_pagamento\":\"BOLETO\"}");

    assertThat(resposta.getResponse().getStatus()).isEqualTo(201);
    assertThat(texto(resposta)).contains("\"formaPagamento\":\"BOLETO\"");
  }

  @Test
  void shouldReturn409AndSaveNothingWhenInstallmentStaysLocked() throws Exception {
    try (Connection outra = dataSource.getConnection()) {
      outra.setAutoCommit(false);
      try (PreparedStatement trava =
          outra.prepareStatement("SELECT id FROM parcelas WHERE id = ? FOR UPDATE")) {
        trava.setLong(1, parcela);
        trava.executeQuery();

        MvcResult resposta = pagar("{\"valor\":10.00,\"formaPagamento\":\"PIX\"}");

        assertThat(resposta.getResponse().getStatus()).isEqualTo(409);
        assertThat(texto(resposta)).contains("GRAVACAO_SIMULTANEA");
      } finally {
        outra.rollback();
      }
    }
    assertThat(contar("pagamentos")).isZero();
    assertThat(contar("financeiro")).isZero();
  }

  @Test
  void shouldFailAndSaveNothingWhenEntryIsRegisteredOutsideTransaction() {
    assertThatThrownBy(() -> financeiroService.registrarEntrada(new Pagamento()))
        .isInstanceOf(IllegalTransactionStateException.class);

    assertThat(contar("financeiro")).isZero();
  }

  private MvcResult pagar(String corpo) throws Exception {
    return enviar(post("/api/v1/parcelas/" + parcela + "/pagamentos"), corpo).andReturn();
  }

  private void recusado(MvcResult resposta, String trecho) throws Exception {
    assertThat(resposta.getResponse().getStatus()).isEqualTo(400);
    assertThat(texto(resposta)).contains(trecho);
    assertThat(contar("pagamentos")).isZero();
    assertThat(contar("financeiro")).isZero();
  }

  private static String texto(MvcResult resposta) throws Exception {
    return resposta.getResponse().getContentAsString(StandardCharsets.UTF_8);
  }
}
