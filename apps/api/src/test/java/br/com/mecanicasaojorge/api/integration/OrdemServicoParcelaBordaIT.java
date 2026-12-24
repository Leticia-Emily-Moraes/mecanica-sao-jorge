package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.Statement;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/**
 * Bordas de QA da F21 contra MySQL real. O relogio esta em 2027-01-01T01:00Z, que ainda e
 * 2026-12-31 em Sao Paulo: cobre fuso e virada de ano juntos. Dados ficticios.
 */
@Import(OrdemServicoParcelaBordaIT.RelogioNaViradaDoAno.class)
@ExtendWith(OutputCaptureExtension.class)
class OrdemServicoParcelaBordaIT extends OrdemServicoItemSuporte {

  private static final String TRES_SEMANAIS =
      "{\"numeroParcelas\":3,\"periodicidade\":\"SEMANAL\"}";
  private static final String CPF = "12345678909";
  private static final String TELEFONE = "11900000000";

  @TestConfiguration
  static class RelogioNaViradaDoAno {

    @Bean
    @Primary
    Clock relogioDeTeste() {
      return Clock.fixed(Instant.parse("2027-01-01T01:00:00Z"), ZoneOffset.UTC);
    }
  }

  @AfterEach
  void limparParcelas() {
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @ParameterizedTest
  @CsvSource({
    "31, 2026-12-31, 2027-01-31, 2027-02-28",
    "30, 2027-01-30, 2027-02-28, 2027-03-30",
    "29, 2027-01-29, 2027-02-28, 2027-03-29"
  })
  void shouldUseSaoPauloDateWhenMonthlyAcrossTheYear(
      int dia, String primeira, String segunda, String terceira) throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");
    // 29 e 30 ja passaram em 31/12, entao comecam em janeiro
    gerar(
            ordem,
            "{\"numeroParcelas\":3,\"periodicidade\":\"MENSAL\",\"diaVencimento\":%d}"
                .formatted(dia))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$[0].dataVencimento").value(primeira))
        .andExpect(jsonPath("$[1].dataVencimento").value(segunda))
        .andExpect(jsonPath("$[2].dataVencimento").value(terceira));
  }

  @Test
  void shouldCrossTheYearWhenWeekly() throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");

    gerar(ordem, TRES_SEMANAIS)
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$[0].dataVencimento").value("2027-01-07"))
        .andExpect(jsonPath("$[2].dataVencimento").value("2027-01-21"));
  }

  /** Fluxo critico: itens e desconto pela API, finaliza, parcela, entrega e tenta mexer. */
  @Test
  void shouldKeepSumEqualToTotalWhenOrderGoesThroughTheWholeFlow() throws Exception {
    long ordem = novaOs("EM_ANDAMENTO");
    incluirServico(ordem, servico("150.00", true), 1).andExpect(status().isCreated());
    incluirPeca(ordem, peca("33.35", 10, true), 3).andExpect(status().isCreated());
    descontar(ordem, "0.04").andExpect(status().isOk());
    mudarStatus(ordem, "FINALIZADA").andExpect(status().isOk());

    gerar(ordem, "{\"numeroParcelas\":7,\"periodicidade\":\"SEMANAL\"}")
        .andExpect(status().isCreated());

    mudarStatus(ordem, "CANCELADA").andExpect(status().is(422));
    descontar(ordem, "10.00").andExpect(status().isConflict());
    incluirServico(ordem, servico("10.00", true), 1).andExpect(status().isConflict());
    mudarStatus(ordem, "ENTREGUE").andExpect(status().isOk());
    gerar(ordem, TRES_SEMANAIS)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.erros[0].chave").value("os.parcelas.ja_geradas"));

    assertThat(coluna(ordem, "valor_total")).isEqualByComparingTo("250.01");
    assertThat(somaDasParcelas(ordem)).isEqualByComparingTo("250.01");
    assertThat(contar("parcelas")).isEqualTo(7);
  }

  @ParameterizedTest
  @ValueSource(strings = {"99999999.99", "1000.00", "0.13", "0.05", "0.01"})
  void shouldSumExactlyInTheDatabaseWhenSplitInTwelve(String total) throws Exception {
    long ordem = osComTotal("FINALIZADA", total);

    gerar(ordem, "{\"numeroParcelas\":12,\"periodicidade\":\"SEMANAL\"}")
        .andExpect(status().isCreated());

    assertThat(somaDasParcelas(ordem)).isEqualByComparingTo(total);
  }

  @Test
  void shouldCreateOneSetWhenEightRequestsArriveTogether() throws Exception {
    long ordem = osComTotal("FINALIZADA", "300.00");
    CountDownLatch largada = new CountDownLatch(1);
    ExecutorService executor = Executors.newFixedThreadPool(8);
    List<String> respostas = new ArrayList<>();
    try {
      List<Future<String>> chamadas = new ArrayList<>();
      for (int chamada = 0; chamada < 8; chamada++) {
        chamadas.add(
            executor.submit(
                () -> {
                  largada.await();
                  var resposta = gerar(ordem, TRES_SEMANAIS).andReturn().getResponse();
                  String corpo = resposta.getContentAsString();
                  return resposta.getStatus()
                      + (corpo.contains("os.parcelas.ja_geradas") ? " ja_geradas" : "");
                }));
      }
      largada.countDown();
      for (Future<String> chamada : chamadas) {
        respostas.add(chamada.get(60, TimeUnit.SECONDS));
      }
    } finally {
      executor.shutdownNow();
    }

    List<String> esperadas = new ArrayList<>(Collections.nCopies(7, "409 ja_geradas"));
    esperadas.add("201");
    assertThat(respostas).containsExactlyInAnyOrderElementsOf(esperadas);
    assertThat(contar("parcelas")).isEqualTo(3);
  }

  @ParameterizedTest
  @CsvSource({
    "EM_ANDAMENTO, 0.00, OS_PARCELAS_STATUS_INVALIDO",
    "CANCELADA,    0.00, OS_PARCELAS_STATUS_INVALIDO",
    "ENTREGUE,     0.00, OS_PARCELAS_TOTAL_ZERO"
  })
  void shouldCheckStatusBeforeTotalWhenBothFail(String situacao, String total, String codigo)
      throws Exception {
    long ordem = osComTotal(situacao, total);

    gerar(ordem, TRES_SEMANAIS).andExpect(jsonPath("$.codigo").value(codigo));
  }

  @Test
  void shouldAnswerAlreadyGeneratedWhenTotalBecameZeroAfterwards() throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");
    gerar(ordem, TRES_SEMANAIS).andExpect(status().isCreated());
    jdbcTemplate.update("UPDATE ordens_servico SET valor_total = 0 WHERE id = ?", ordem);

    gerar(ordem, TRES_SEMANAIS)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("OS_PARCELAS_JA_GERADAS"));
  }

  @ParameterizedTest
  @ValueSource(
      strings = {
        "{\"numeroParcelas\":99999999999999999999,\"periodicidade\":\"SEMANAL\"}",
        "{\"numeroParcelas\":-1,\"periodicidade\":\"SEMANAL\"}",
        "{\"numeroParcelas\":\"3\",\"periodicidade\":\"SEMANAL\"}",
        "{\"numeroParcelas\":true,\"periodicidade\":\"SEMANAL\"}",
        "{\"numeroParcelas\":3,\"periodicidade\":\"mensal\",\"diaVencimento\":10}",
        "{\"numeroParcelas\":3,\"periodicidade\":0}",
        "{\"numeroParcelas\":3,\"periodicidade\":[\"SEMANAL\"]}",
        "{\"numeroParcelas\":3,\"periodicidade\":\"SEMANAL\",\"diaVencimento\":\"\"}",
        "{\"numeroParcelas\":3,\"periodicidade\":\"SEMANAL\",\"diaVencimento\":{}}",
        "{\"numeroParcelas\":3,\"periodicidade\":\"MENSAL\",\"diaVencimento\":10.5}",
        "{\"numeroParcelas\":3,\"periodicidade\":\"MENSAL\",\"diaVencimento\":null}",
        "null"
      })
  void shouldReturn400AndPersistNothingWhenInputIsHostile(String corpo) throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");

    gerar(ordem, corpo).andExpect(status().isBadRequest());

    assertThat(contar("parcelas")).isZero();
  }

  @Test
  void shouldAcceptWhenWeeklyHasExplicitNullDay() throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");

    gerar(ordem, "{\"numeroParcelas\":1,\"periodicidade\":\"SEMANAL\",\"diaVencimento\":null}")
        .andExpect(status().isCreated());
  }

  @Test
  void shouldIgnoreClientValuesWhenPayloadHasExtraFields() throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");

    gerar(
            ordem,
            "{\"numeroParcelas\":1,\"periodicidade\":\"SEMANAL\",\"valorPrevisto\":1,"
                + "\"dataVencimento\":\"2000-01-01\",\"status\":\"PAGO\"}")
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$[0].valorPrevisto").value(100.0))
        .andExpect(jsonPath("$[0].dataVencimento").value("2027-01-07"))
        .andExpect(jsonPath("$[0].status").doesNotExist());
  }

  @Test
  void shouldReturn409WhenOrderStaysLockedByAnotherTransaction() throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");

    try (Connection outra = jdbcTemplate.getDataSource().getConnection()) {
      outra.setAutoCommit(false);
      try (Statement consulta = outra.createStatement()) {
        consulta.executeQuery("SELECT id FROM ordens_servico WHERE id = " + ordem + " FOR UPDATE");
        gerar(ordem, TRES_SEMANAIS)
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.codigo").value("GRAVACAO_SIMULTANEA"));
      } finally {
        outra.rollback();
      }
    }

    assertThat(contar("parcelas")).isZero();
  }

  @Test
  void shouldRefuseWhenMethodOrContentTypeIsWrong() throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");

    mockMvc
        .perform(get(URL + ordem + "/parcelas").with(usuario()))
        .andExpect(status().isMethodNotAllowed());
    mockMvc
        .perform(
            post(URL + ordem + "/parcelas")
                .with(usuario())
                .contentType(MediaType.TEXT_PLAIN)
                .content(TRES_SEMANAIS))
        .andExpect(status().isUnsupportedMediaType());

    assertThat(contar("parcelas")).isZero();
  }

  @Test
  void shouldReturn401WhenTokenIsNotValid() throws Exception {
    mockMvc
        .perform(
            post(URL + 999_999 + "/parcelas")
                .header(HttpHeaders.AUTHORIZATION, "Bearer nao.e.um-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content(TRES_SEMANAIS))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void shouldNotLeakPersonalDataWhenRequestIsRejectedOrFails(CapturedOutput saida)
      throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");
    // a captura acumula a saida da classe inteira: vale so o que sai daqui em diante
    int inicio = saida.getAll().length();
    String dadoNoCorpo =
        "{\"numeroParcelas\":\"%s\",\"periodicidade\":\"%s\",\"nome\":\"%s\"}"
            .formatted(CPF, TELEFONE, NOME_CLIENTE);

    gerar(ordem, dadoNoCorpo).andExpect(status().isBadRequest());
    gerar(ordem, "{\"nome\":\"" + NOME_CLIENTE + "\",").andExpect(status().isBadRequest());
    gerar(osComTotal("EM_ANDAMENTO", "1.00"), TRES_SEMANAIS).andExpect(status().isConflict());
    gerar(osComTotal("FINALIZADA", "0.00"), TRES_SEMANAIS).andExpect(status().is(422));
    jdbcTemplate.execute("ALTER TABLE parcelas ADD CONSTRAINT ck_qa_falha CHECK (numero < 3)");
    try {
      gerar(ordem, TRES_SEMANAIS).andExpect(status().isInternalServerError());
    } finally {
      jdbcTemplate.execute("ALTER TABLE parcelas DROP CHECK ck_qa_falha");
    }

    assertThat(saida.getAll().substring(inicio))
        .contains("motivo=STATUS")
        .contains("motivo=TOTAL_ZERO")
        .doesNotContain(NOME_CLIENTE, PLACA, CPF, TELEFONE, "maria@oficina.test", "Rua Ficticia");
    assertThat(contar("parcelas")).isZero();
  }

  private long osComTotal(String situacao, String total) {
    long ordem = novaOs(situacao);
    jdbcTemplate.update(
        "UPDATE ordens_servico SET valor_total = ? WHERE id = ?", new BigDecimal(total), ordem);
    return ordem;
  }

  private ResultActions gerar(long ordem, String corpo) throws Exception {
    return enviar(post(URL + ordem + "/parcelas"), corpo);
  }

  private ResultActions mudarStatus(long ordem, String destino) throws Exception {
    return enviar(patch(URL + ordem + "/status"), "{\"status\":\"" + destino + "\"}");
  }

  private BigDecimal somaDasParcelas(long ordem) {
    return jdbcTemplate.queryForObject(
        "SELECT SUM(valor_previsto) FROM parcelas WHERE ordem_id = ?", BigDecimal.class, ordem);
  }
}
