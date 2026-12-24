package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.RepeatedTest;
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
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/** Geracao de parcelas da OS (F21) contra MySQL real, com relogio fixo. Dados ficticios. */
@Import(OrdemServicoParcelaIT.RelogioFixo.class)
@ExtendWith(OutputCaptureExtension.class)
class OrdemServicoParcelaIT extends OrdemServicoItemSuporte {

  private static final String TRES_MENSAIS =
      "{\"numeroParcelas\":3,\"periodicidade\":\"MENSAL\",\"diaVencimento\":10}";
  private static final String TRES_SEMANAIS =
      "{\"numeroParcelas\":3,\"periodicidade\":\"SEMANAL\"}";

  @TestConfiguration
  static class RelogioFixo {

    @Bean
    @Primary
    Clock relogioDeTeste() {
      return Clock.fixed(Instant.parse("2026-11-05T15:00:00Z"), ZoneOffset.UTC);
    }
  }

  /** O suporte nao limpa parcelas, e a FK impediria apagar as ordens no proximo teste. */
  @AfterEach
  void limparParcelas() {
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldCreateMonthlyInstallmentsWhenOrderIsFinished() throws Exception {
    long ordem = osComTotal("FINALIZADA", "300.00");

    gerar(ordem, TRES_MENSAIS)
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.length()").value(3))
        .andExpect(jsonPath("$[0].numero").value(1))
        .andExpect(jsonPath("$[0].totalParcelas").value(3))
        .andExpect(jsonPath("$[0].valorPrevisto").value(100.0))
        .andExpect(jsonPath("$[0].dataVencimento").value("2026-11-10"))
        .andExpect(jsonPath("$[1].dataVencimento").value("2026-12-10"))
        .andExpect(jsonPath("$[2].dataVencimento").value("2027-01-10"))
        .andExpect(jsonPath("$[0].status").doesNotExist())
        .andExpect(jsonPath("$[0].id").doesNotExist());

    assertThat(vencimentosGravados(ordem))
        .containsExactly("2026-11-10", "2026-12-10", "2027-01-10");
  }

  @Test
  void shouldCreateWeeklyInstallmentsWithCentsOnLastWhenOrderIsDelivered() throws Exception {
    long ordem = osComTotal("ENTREGUE", "100.00");

    gerar(ordem, TRES_SEMANAIS)
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$[0].dataVencimento").value("2026-11-12"))
        .andExpect(jsonPath("$[2].dataVencimento").value("2026-11-26"));

    assertThat(
            jdbcTemplate.queryForList(
                "SELECT valor_previsto FROM parcelas WHERE ordem_id = ? ORDER BY numero",
                BigDecimal.class,
                ordem))
        .containsExactly(new BigDecimal("33.33"), new BigDecimal("33.33"), new BigDecimal("33.34"));
    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT status FROM ordens_servico WHERE id = ?", String.class, ordem))
        .isEqualTo("ENTREGUE");
  }

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      textBlock =
          """
          {"numeroParcelas":0,"periodicidade":"SEMANAL"} | numeroParcelas | numeroParcelas.invalido
          {"numeroParcelas":13,"periodicidade":"SEMANAL"} | numeroParcelas | numeroParcelas.invalido
          {"periodicidade":"SEMANAL"} | numeroParcelas | numeroParcelas.invalido
          {"numeroParcelas":2.5,"periodicidade":"SEMANAL"} | numeroParcelas | numeroParcelas.invalido
          {"numeroParcelas":2,"periodicidade":"QUINZENAL"} | periodicidade | periodicidade.invalida
          {"numeroParcelas":2} | periodicidade | periodicidade.invalida
          {"numeroParcelas":2,"periodicidade":"MENSAL","diaVencimento":0} | diaVencimento | diaVencimento.faixa
          {"numeroParcelas":2,"periodicidade":"MENSAL","diaVencimento":32} | diaVencimento | diaVencimento.faixa
          {"numeroParcelas":2,"periodicidade":"MENSAL","diaVencimento":"10"} | diaVencimento | diaVencimento.faixa
          {"numeroParcelas":2,"periodicidade":"MENSAL"} | diaVencimento | diaVencimento.obrigatorio
          {"numeroParcelas":2,"periodicidade":"SEMANAL","diaVencimento":10} | diaVencimento | diaVencimento.proibido
          """)
  void shouldReturn400WithFieldAndKeyWhenInputIsInvalid(String corpo, String campo, String chave)
      throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");

    gerar(ordem, corpo)
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros.length()").value(1))
        .andExpect(jsonPath("$.erros[0].campo").value(campo))
        .andExpect(jsonPath("$.erros[0].chave").value("os.parcelas.form." + chave));

    assertThat(contar("parcelas")).isZero();
  }

  @Test
  void shouldAnswerInPortugueseWhenInputIsInvalid() throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");

    gerar(ordem, "{\"numeroParcelas\":2,\"periodicidade\":\"SEMANAL\",\"diaVencimento\":10}")
        .andExpect(jsonPath("$.mensagem").value("Parcelas semanais não aceitam dia de vencimento"));
  }

  @ParameterizedTest
  @ValueSource(strings = {"", "{", "[]"})
  void shouldReturn400WhenBodyIsUnreadable(String corpo) throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");

    gerar(ordem, corpo).andExpect(status().isBadRequest());

    assertThat(contar("parcelas")).isZero();
  }

  @ParameterizedTest
  @ValueSource(strings = {"0", "-1", "abc"})
  void shouldReturn400WhenOrderIdIsInvalid(String id) throws Exception {
    enviar(post(URL + id + "/parcelas"), TRES_SEMANAIS).andExpect(status().isBadRequest());
  }

  @Test
  void shouldReturn401WhenThereIsNoToken() throws Exception {
    long ordem = osComTotal("FINALIZADA", "100.00");

    mockMvc
        .perform(
            post(URL + ordem + "/parcelas")
                .contentType(MediaType.APPLICATION_JSON)
                .content(TRES_SEMANAIS))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.codigo").value("NAO_AUTENTICADO"));

    assertThat(contar("parcelas")).isZero();
  }

  @Test
  void shouldReturn404WhenOrderDoesNotExist() throws Exception {
    gerar(999_999, TRES_SEMANAIS)
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("ORDEM_SERVICO_NAO_ENCONTRADA"));
  }

  @ParameterizedTest
  @ValueSource(strings = {"ABERTA", "EM_ANALISE", "AGUARDANDO_PECA", "EM_ANDAMENTO", "CANCELADA"})
  void shouldReturn409WhenStatusDoesNotAllowInstallments(String situacao) throws Exception {
    long ordem = osComTotal(situacao, "100.00");

    gerar(ordem, TRES_SEMANAIS)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("OS_PARCELAS_STATUS_INVALIDO"))
        .andExpect(
            jsonPath("$.mensagem")
                .value("A OS precisa estar FINALIZADA ou ENTREGUE para gerar parcelas"))
        .andExpect(jsonPath("$.erros[0].chave").value("os.parcelas.status_invalido"));

    assertThat(contar("parcelas")).isZero();
  }

  @Test
  void shouldReturn409AndKeepFirstSetWhenInstallmentsAlreadyExist() throws Exception {
    long ordem = osComTotal("FINALIZADA", "300.00");
    gerar(ordem, TRES_SEMANAIS).andExpect(status().isCreated());

    gerar(ordem, TRES_MENSAIS)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("OS_PARCELAS_JA_GERADAS"))
        .andExpect(jsonPath("$.mensagem").value("Parcelas já geradas para esta OS"))
        .andExpect(jsonPath("$.erros[0].chave").value("os.parcelas.ja_geradas"));

    assertThat(vencimentosGravados(ordem))
        .containsExactly("2026-11-12", "2026-11-19", "2026-11-26");
  }

  @Test
  void shouldReturn422WhenTotalIsZero() throws Exception {
    long ordem = osComTotal("FINALIZADA", "0.00");

    gerar(ordem, TRES_SEMANAIS)
        .andExpect(status().is(422))
        .andExpect(jsonPath("$.erro").value("Unprocessable Entity"))
        .andExpect(jsonPath("$.codigo").value("OS_PARCELAS_TOTAL_ZERO"))
        .andExpect(jsonPath("$.mensagem").value("OS com total zero não pode gerar parcelas"))
        .andExpect(jsonPath("$.erros[0].chave").value("os.parcelas.total_zero"));

    assertThat(contar("parcelas")).isZero();
  }

  @Test
  void shouldKeepNoInstallmentWhenThirdInsertFails() throws Exception {
    long ordem = osComTotal("FINALIZADA", "300.00");
    jdbcTemplate.execute(
        "ALTER TABLE parcelas ADD CONSTRAINT ck_it_parcela_falha CHECK (numero < 3)");
    try {
      gerar(ordem, TRES_SEMANAIS).andExpect(status().isInternalServerError());

      assertThat(contar("parcelas")).isZero();
    } finally {
      jdbcTemplate.execute("ALTER TABLE parcelas DROP CHECK ck_it_parcela_falha");
    }
  }

  @RepeatedTest(5)
  void shouldCreateOneSetWhenTwoRequestsArriveTogether() throws Exception {
    long ordem = osComTotal("FINALIZADA", "300.00");
    CountDownLatch largada = new CountDownLatch(1);
    ExecutorService executor = Executors.newFixedThreadPool(2);
    List<Integer> respostas = new ArrayList<>();
    try {
      List<Future<Integer>> chamadas = new ArrayList<>();
      for (int chamada = 0; chamada < 2; chamada++) {
        chamadas.add(
            executor.submit(
                () -> {
                  largada.await();
                  return gerar(ordem, TRES_SEMANAIS).andReturn().getResponse().getStatus();
                }));
      }
      largada.countDown();
      for (Future<Integer> chamada : chamadas) {
        respostas.add(chamada.get(30, TimeUnit.SECONDS));
      }
    } finally {
      executor.shutdownNow();
    }

    assertThat(respostas).containsExactlyInAnyOrder(201, 409);
    assertThat(contar("parcelas")).isEqualTo(3);
  }

  @Test
  void shouldRejectRepeatedNumberInTheSameOrderAtTheDatabase() {
    long ordem = osComTotal("FINALIZADA", "100.00");
    String insercao =
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, "
            + "data_vencimento) VALUES (?, 1, 1, 100.00, '2026-11-10')";
    jdbcTemplate.update(insercao, ordem);

    assertThatThrownBy(() -> jdbcTemplate.update(insercao, ordem))
        .isInstanceOf(DataIntegrityViolationException.class);
  }

  @Test
  void shouldLogOnlyIdsWhenInstallmentsAreCreatedOrRefused(CapturedOutput saida) throws Exception {
    long ordem = osComTotal("FINALIZADA", "300.00");

    gerar(ordem, TRES_SEMANAIS).andExpect(status().isCreated());
    gerar(ordem, TRES_SEMANAIS).andExpect(status().isConflict());

    assertThat(saida.getAll())
        .contains("ordens-servico.parcelas.gerada ordemId=" + ordem + " parcelaIds=[")
        .contains("ordens-servico.parcelas.recusada ordemId=" + ordem + " motivo=JA_GERADAS")
        .doesNotContain(NOME_CLIENTE, PLACA, "12345678909", "11900000000", "maria@oficina.test");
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

  private List<String> vencimentosGravados(long ordem) {
    return jdbcTemplate.queryForList(
        "SELECT DATE_FORMAT(data_vencimento, '%Y-%m-%d') FROM parcelas "
            + "WHERE ordem_id = ? ORDER BY numero",
        String.class, ordem);
  }
}
