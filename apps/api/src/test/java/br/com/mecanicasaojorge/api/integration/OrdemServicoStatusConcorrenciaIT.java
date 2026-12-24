package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

/** Atomicidade e corrida do cancelamento da OS (F20, ADR-062). */
class OrdemServicoStatusConcorrenciaIT extends OrdemServicoItemSuporte {

  private static final String RESTRICAO = "ck_teste_falha_no_cancelamento";

  private boolean restricaoCriada;

  @AfterEach
  void removerRestricao() {
    if (restricaoCriada) {
      jdbcTemplate.execute("ALTER TABLE movimentacoes_estoque DROP CHECK " + RESTRICAO);
      restricaoCriada = false;
    }
  }

  @Test
  void shouldKeepStatusAndStockWhenSecondAdjustmentCannotBeSaved() throws Exception {
    long pecaA = peca("25.00", 10, true);
    long pecaB = peca("40.00", 4, true);
    incluirPeca(os, pecaA, 2).andExpect(status().isCreated());
    incluirPeca(os, pecaB, 1).andExpect(status().isCreated());
    jdbcTemplate.update("UPDATE ordens_servico SET status = 'EM_ANDAMENTO' WHERE id = ?", os);
    // So a devolucao de 1 unidade falha: a da peca B, gravada depois da peca A.
    jdbcTemplate.execute(
        "ALTER TABLE movimentacoes_estoque ADD CONSTRAINT "
            + RESTRICAO
            + " CHECK (motivo NOT LIKE 'Cancelamento%' OR quantidade <> 1)");
    restricaoCriada = true;

    cancelar(os).andExpect(status().is5xxServerError());

    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT status FROM ordens_servico WHERE id = ?", String.class, os))
        .isEqualTo("EM_ANDAMENTO");
    assertThat(saldo(pecaA)).isEqualTo(8);
    assertThat(saldo(pecaB)).isEqualTo(3);
    assertThat(contar("movimentacoes_estoque")).isEqualTo(2);
  }

  @RepeatedTest(10)
  void shouldReturnPartsOnceWhenTwoCancellationsRunTogether() throws Exception {
    long peca = peca("25.00", 10, true);
    incluirPeca(os, peca, 2).andExpect(status().isCreated());

    List<Integer> respostas = emParalelo(() -> cancelar(os), () -> cancelar(os));

    assertThat(respostas).containsExactlyInAnyOrder(200, 422);
    assertThat(saldo(peca)).isEqualTo(10);
    assertThat(contar("movimentacoes_estoque")).isEqualTo(2);
  }

  @RepeatedTest(10)
  void shouldReturnPartsOnceWhenCancellationRacesItemRemoval() throws Exception {
    long peca = peca("25.00", 10, true);
    String json =
        incluirPeca(os, peca, 2).andReturn().getResponse().getContentAsString();
    long item = JsonPath.<Integer>read(json, "$.itensPecas[0].id");

    List<Integer> respostas = emParalelo(() -> cancelar(os), () -> removerPeca(os, item));

    assertThat(respostas.get(0)).isEqualTo(200);
    assertThat(respostas.get(1)).isIn(204, 409);
    assertThat(saldo(peca)).isEqualTo(10);
    assertThat(contar("movimentacoes_estoque")).isEqualTo(2);
  }

  @RepeatedTest(5)
  void shouldNotDeadlockWhenTwoOrdersWithTheSamePartsAreCanceled() throws Exception {
    long outra = novaOs("ABERTA");
    long pecaA = peca("25.00", 10, true);
    long pecaB = peca("40.00", 10, true);
    incluirPeca(os, pecaA, 1).andExpect(status().isCreated());
    incluirPeca(os, pecaB, 1).andExpect(status().isCreated());
    incluirPeca(outra, pecaB, 1).andExpect(status().isCreated());
    incluirPeca(outra, pecaA, 1).andExpect(status().isCreated());

    List<Integer> respostas = emParalelo(() -> cancelar(os), () -> cancelar(outra));

    assertThat(respostas).containsExactly(200, 200);
    assertThat(saldo(pecaA)).isEqualTo(10);
    assertThat(saldo(pecaB)).isEqualTo(10);
  }

  private ResultActions cancelar(long ordem) throws Exception {
    return enviar(patch(URL + ordem + "/status"), "{\"status\":\"CANCELADA\"}");
  }

  private static List<Integer> emParalelo(
      Callable<ResultActions> primeira, Callable<ResultActions> segunda) throws Exception {
    ExecutorService executor = Executors.newFixedThreadPool(2);
    CountDownLatch largada = new CountDownLatch(1);
    try {
      List<Future<Integer>> tarefas = new ArrayList<>();
      for (Callable<ResultActions> requisicao : List.of(primeira, segunda)) {
        tarefas.add(
            executor.submit(
                () -> {
                  largada.await();
                  return requisicao.call().andReturn().getResponse().getStatus();
                }));
      }
      largada.countDown();
      List<Integer> respostas = new ArrayList<>();
      for (Future<Integer> tarefa : tarefas) {
        respostas.add(tarefa.get(30, TimeUnit.SECONDS));
      }
      return respostas;
    } finally {
      executor.shutdownNow();
    }
  }
}
