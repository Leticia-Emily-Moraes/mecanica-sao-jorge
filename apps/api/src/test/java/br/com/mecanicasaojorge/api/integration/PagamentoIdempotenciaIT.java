package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import java.io.UnsupportedEncodingException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;

/** Idempotency-Key no recebimento de parcela, contra MySQL real. Dados ficticios. */
class PagamentoIdempotenciaIT extends OrdemServicoItemSuporte {

  private static final String CORPO =
      "{\"valor\":100.00,\"formaPagamento\":\"PIX\",\"data\":\"2026-01-05\"}";

  @BeforeEach
  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM financeiro");
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldRepeatResponseAndSaveOnceWhenPaidOffPaymentIsResent() throws Exception {
    long parcela = parcela(1);
    String chave = UUID.randomUUID().toString();

    var primeira = pagar(parcela, CORPO, chave);
    var segunda = pagar(parcela, CORPO, chave);

    assertThat(primeira.getStatus()).isEqualTo(201);
    assertThat(segunda.getStatus()).isEqualTo(201);
    assertThat(texto(segunda)).isEqualTo(texto(primeira)).contains("\"status\":\"PAGO\"");
    assertUmRecebimento();
  }

  @Test
  void shouldRepeatOriginalStateWhenAnotherPaymentCameAfter() throws Exception {
    long parcela = parcela(1);
    String chave = UUID.randomUUID().toString();
    String metade = CORPO.replace("100.00", "50.00");
    var primeira = pagar(parcela, metade, chave);
    pagar(parcela, metade, UUID.randomUUID().toString());

    var repetida = pagar(parcela, metade, chave);

    assertThat(texto(repetida))
        .isEqualTo(texto(primeira))
        .contains("\"valorPago\":50.00", "\"saldo\":50.00");
    assertThat(contar("pagamentos")).isEqualTo(2);
  }

  @Test
  void shouldReturn422WhenKeyIsReusedWithAnotherContentOrInstallment() throws Exception {
    long parcela = parcela(1);
    long outra = parcela(2);
    String chave = UUID.randomUUID().toString();
    pagar(parcela, CORPO, chave);

    for (var resposta :
        List.of(
            pagar(parcela, CORPO.replace("PIX", "DINHEIRO"), chave),
            pagar(outra, CORPO, chave))) {
      assertThat(resposta.getStatus()).isEqualTo(422);
      assertThat(texto(resposta))
          .contains("\"codigo\":\"CHAVE_IDEMPOTENCIA_REUTILIZADA\"")
          .doesNotContain(chave);
    }
    assertUmRecebimento();
  }

  @Test
  void shouldReturn400AndSaveNothingWhenKeyIsNotAnUuid() throws Exception {
    var resposta = pagar(parcela(1), CORPO, "abc");

    assertThat(resposta.getStatus()).isEqualTo(400);
    assertThat(texto(resposta)).contains("O cabeçalho Idempotency-Key deve ser um UUID");
    assertThat(contar("pagamentos")).isZero();
  }

  @Test
  void shouldKeepPreviousBehaviorWhenHeaderIsAbsent() throws Exception {
    long parcela = parcela(1);

    assertThat(pagar(parcela, CORPO, null).getStatus()).isEqualTo(201);
    assertThat(pagar(parcela, CORPO, null).getStatus()).isEqualTo(422);
    assertUmRecebimento();
  }

  @Test
  void shouldSaveASinglePaymentAndEntryWhenSameKeyArrivesSimultaneously() throws Exception {
    for (int rodada = 0; rodada < 5; rodada++) {
      limpar();
      long parcela = parcela(1);
      String chave = UUID.randomUUID().toString();
      Callable<MockHttpServletResponse> envio = () -> pagar(parcela, CORPO, chave);

      List<MockHttpServletResponse> respostas = juntos(List.of(envio, envio, envio, envio));

      assertThat(respostas).extracting(MockHttpServletResponse::getStatus).containsOnly(201);
      assertThat(respostas.stream().map(PagamentoIdempotenciaIT::texto).distinct()).hasSize(1);
      assertUmRecebimento();
    }
  }

  @Test
  void shouldSaveOnceWhenSameKeyArrivesSimultaneouslyOnDifferentInstallments() throws Exception {
    for (int rodada = 0; rodada < 5; rodada++) {
      limpar();
      long parcela = parcela(1);
      long outra = parcela(2);
      String chave = UUID.randomUUID().toString();

      List<MockHttpServletResponse> respostas =
          juntos(List.of(() -> pagar(parcela, CORPO, chave), () -> pagar(outra, CORPO, chave)));

      assertThat(respostas)
          .extracting(MockHttpServletResponse::getStatus)
          .containsExactlyInAnyOrder(201, 422);
      assertUmRecebimento();
    }
  }

  private void assertUmRecebimento() {
    assertThat(contar("pagamentos")).isEqualTo(1);
    assertThat(contar("financeiro")).isEqualTo(1);
    assertThat(
            jdbcTemplate.queryForObject("SELECT SUM(valor) FROM financeiro", BigDecimal.class))
        .isEqualByComparingTo("100.00");
  }

  private long parcela(int numero) {
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, ?, 2, 100.00, '2099-12-31')",
        os,
        numero);
    return ultimoId("parcelas");
  }

  private MockHttpServletResponse pagar(long parcela, String corpo, String chave)
      throws Exception {
    var requisicao =
        post("/api/v1/parcelas/" + parcela + "/pagamentos")
            .with(usuario())
            .contentType(MediaType.APPLICATION_JSON)
            .content(corpo);
    if (chave != null) {
      requisicao.header("Idempotency-Key", chave);
    }
    return mockMvc.perform(requisicao).andReturn().getResponse();
  }

  private static <T> List<T> juntos(List<Callable<T>> chamadas) throws Exception {
    CountDownLatch largada = new CountDownLatch(1);
    ExecutorService executor = Executors.newFixedThreadPool(chamadas.size());
    try {
      List<Future<T>> futuros = new ArrayList<>();
      for (Callable<T> chamada : chamadas) {
        futuros.add(
            executor.submit(
                () -> {
                  largada.await();
                  return chamada.call();
                }));
      }
      largada.countDown();
      List<T> resultados = new ArrayList<>();
      for (Future<T> futuro : futuros) {
        resultados.add(futuro.get());
      }
      return resultados;
    } finally {
      executor.shutdownNow();
    }
  }

  private static String texto(MockHttpServletResponse resposta) {
    try {
      return resposta.getContentAsString(StandardCharsets.UTF_8);
    } catch (UnsupportedEncodingException impossivel) {
      throw new IllegalStateException(impossivel);
    }
  }
}
