package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.IntStream;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;

/** Lancamento manual e Idempotency-Key pela borda HTTP, contra MySQL real. Dados ficticios. */
@ExtendWith(OutputCaptureExtension.class)
class LancamentoManualIT extends OrdemServicoItemSuporte {

  private static final String ROTA = "/api/v1/financeiro";
  private static final String DESCRICAO = "Aluguel do Fulano Ficticio";

  @BeforeEach
  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM financeiro");
  }

  @Test
  void shouldCreateManualEntryWithoutPaymentOrOrder() throws Exception {
    var resposta = criar(corpo("SAIDA", "1500.5", "  " + DESCRICAO + "  ", "2026-01-05"), null);

    assertThat(resposta.getStatus()).isEqualTo(201);
    long id = ultimoId("financeiro");
    assertThat(resposta.getHeader("Location")).isEqualTo(ROTA + "/" + id);
    assertThat(texto(resposta))
        .isEqualTo(
            "{\"id\":%d,\"tipo\":\"SAIDA\",\"valor\":1500.50,\"descricao\":\"%s\","
                    .formatted(id, DESCRICAO)
                + "\"data\":\"2026-01-05\",\"ordemServicoId\":null,\"pagamentoId\":null}");
    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM financeiro WHERE pagamento_id IS NULL AND ordem_id IS NULL "
                    + "AND chave_idempotencia IS NULL",
                Integer.class))
        .isEqualTo(1);
  }

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "SAIDA | 0 | Conta | 2026-01-05 | valor | O valor deve ser maior que zero",
        "SAIDA | -1.00 | Conta | 2026-01-05 | valor | O valor deve ser maior que zero",
        "SAIDA | 1.001 | Conta | 2026-01-05 | valor | 2 casas decimais",
        "TRANSFERENCIA | 1 | Conta | 2026-01-05 | tipo | O tipo deve ser ENTRADA ou SAIDA",
        "SAIDA | 1 | '   ' | 2026-01-05 | descricao | Informe a descrição",
        "SAIDA | 1 | Conta | 2999-01-01 | data | A data não pode ser futura"
      })
  void shouldReturn400AndSaveNothingWhenFieldIsInvalid(
      String tipo, String valor, String descricao, String data, String campo, String mensagem)
      throws Exception {
    var resposta = criar(corpo(tipo, valor, descricao, data), UUID.randomUUID().toString());

    assertThat(resposta.getStatus()).isEqualTo(400);
    assertThat(texto(resposta)).contains("\"campo\":\"" + campo + "\"", mensagem);
    assertThat(contar("financeiro")).isZero();
  }

  @Test
  void shouldAcceptTodayInSaoPauloAndRejectTomorrow() throws Exception {
    LocalDate hoje = LocalDate.now(ZoneId.of("America/Sao_Paulo"));

    assertThat(criar(corpo("ENTRADA", "1", "Venda", hoje.toString()), null).getStatus())
        .isEqualTo(201);
    assertThat(criar(corpo("ENTRADA", "1", "Venda", hoje.plusDays(1).toString()), null).getStatus())
        .isEqualTo(400);
  }

  @Test
  void shouldReturn401AndSaveNothingWhenTokenIsMissing() throws Exception {
    mockMvc
        .perform(
            post(ROTA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo("SAIDA", "1", "Conta", "2026-01-05")))
        .andExpect(status().isUnauthorized());

    assertThat(contar("financeiro")).isZero();
  }

  @Test
  void shouldSaveOnceAndRepeatResponseWhenSameKeyAndContentAreResent() throws Exception {
    String chave = UUID.randomUUID().toString();
    String corpo = corpo("SAIDA", "20", "Conta de luz", "2026-01-05");

    var primeira = criar(corpo, chave);
    var segunda = criar(corpo.replace("\"valor\":20", "\"valor\":20.00"), chave);

    assertThat(segunda.getStatus()).isEqualTo(201);
    assertThat(texto(segunda)).isEqualTo(texto(primeira));
    assertThat(segunda.getHeader("Location")).isEqualTo(primeira.getHeader("Location"));
    assertThat(contar("financeiro")).isEqualTo(1);
  }

  @Test
  void shouldReturn422AndKeepOriginalWhenSameKeyComesWithAnotherContent() throws Exception {
    String chave = UUID.randomUUID().toString();
    criar(corpo("SAIDA", "20", "Conta de luz", "2026-01-05"), chave);

    var resposta = criar(corpo("SAIDA", "21", "Conta de luz", "2026-01-05"), chave);

    assertThat(resposta.getStatus()).isEqualTo(422);
    assertThat(texto(resposta))
        .contains(
            "\"codigo\":\"CHAVE_IDEMPOTENCIA_REUTILIZADA\"",
            "Idempotency-Key já usada com outro conteúdo; envie uma nova chave")
        .doesNotContain(chave);
    assertThat(contar("financeiro")).isEqualTo(1);
  }

  @ParameterizedTest
  @CsvSource({"''", "abc", "0e8d2c3e5b1a4c2f9d3e1a2b3c4d5e6f"})
  void shouldReturn400WhenKeyIsNotAnUuid(String chave) throws Exception {
    var resposta = criar(corpo("SAIDA", "20", "Conta", "2026-01-05"), chave);

    assertThat(resposta.getStatus()).isEqualTo(400);
    assertThat(texto(resposta))
        .contains(
            "\"campo\":\"Idempotency-Key\"", "O cabeçalho Idempotency-Key deve ser um UUID");
    assertThat(contar("financeiro")).isZero();
  }

  @Test
  void shouldSaveASingleEntryWhenSameKeyArrivesSimultaneously() throws Exception {
    for (int rodada = 0; rodada < 5; rodada++) {
      jdbcTemplate.update("DELETE FROM financeiro");
      String chave = UUID.randomUUID().toString();
      String corpo = corpo("SAIDA", "20", "Conta de luz", "2026-01-05");

      List<MockHttpServletResponse> respostas = juntos(8, () -> criar(corpo, chave));

      assertThat(respostas).extracting(MockHttpServletResponse::getStatus).containsOnly(201);
      assertThat(respostas.stream().map(LancamentoManualIT::id).distinct()).hasSize(1);
      assertThat(contar("financeiro")).isEqualTo(1);
    }
  }

  @Test
  void shouldKeepDescriptionAmountAndKeyOutOfLogs(CapturedOutput saida) throws Exception {
    String chave = UUID.randomUUID().toString();
    String corpo = corpo("SAIDA", "8765.43", DESCRICAO, "2026-01-05");

    criar(corpo, chave);
    criar(corpo, chave);

    assertThat(saida.getAll())
        .contains("financeiro.criar lancamentoId=", "financeiro.criar resultado=repetido")
        .doesNotContain(DESCRICAO, "8765.43", chave);
  }

  private static String corpo(String tipo, String valor, String descricao, String data) {
    return "{\"tipo\":\"%s\",\"valor\":%s,\"descricao\":\"%s\",\"data\":\"%s\"}"
        .formatted(tipo, valor, descricao, data);
  }

  private MockHttpServletResponse criar(String corpo, String chave) throws Exception {
    var requisicao =
        post(ROTA).with(usuario()).contentType(MediaType.APPLICATION_JSON).content(corpo);
    if (chave != null) {
      requisicao.header("Idempotency-Key", chave);
    }
    return mockMvc.perform(requisicao).andReturn().getResponse();
  }

  private static <T> List<T> juntos(int vezes, Callable<T> chamada) throws Exception {
    CountDownLatch largada = new CountDownLatch(1);
    ExecutorService executor = Executors.newFixedThreadPool(vezes);
    try {
      List<Future<T>> futuros =
          IntStream.range(0, vezes)
              .mapToObj(
                  i ->
                      executor.submit(
                          () -> {
                            largada.await();
                            return chamada.call();
                          }))
              .toList();
      largada.countDown();
      List<T> resultados = new java.util.ArrayList<>();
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
    } catch (java.io.UnsupportedEncodingException impossivel) {
      throw new IllegalStateException(impossivel);
    }
  }

  private static long id(MockHttpServletResponse resposta) {
    Number id = JsonPath.read(texto(resposta), "$.id");
    return id.longValue();
  }
}
