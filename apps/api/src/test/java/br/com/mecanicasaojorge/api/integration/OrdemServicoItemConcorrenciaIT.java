package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import javax.sql.DataSource;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.ResultActions;

/** Corrida, atomicidade e espera de lock dos itens da OS (F19, ADR-060). */
class OrdemServicoItemConcorrenciaIT extends OrdemServicoItemSuporte {

  private static final String RESTRICAO = "ck_teste_falha_na_movimentacao";

  @Autowired private DataSource dataSource;

  private boolean restricaoCriada;

  @AfterEach
  void removerRestricao() {
    if (restricaoCriada) {
      jdbcTemplate.execute("ALTER TABLE movimentacoes_estoque DROP CHECK " + RESTRICAO);
      restricaoCriada = false;
    }
  }

  @RepeatedTest(5)
  void shouldAcceptOnlyOneWhenTwoOrdersDisputeTheSameStock() throws Exception {
    long outra = novaOs("ABERTA");
    long peca = peca("25.00", 3, true);

    List<Integer> respostas =
        emParalelo(() -> incluirPeca(os, peca, 2), () -> incluirPeca(outra, peca, 2));

    assertThat(respostas).containsExactlyInAnyOrder(201, 422);
    assertThat(saldo(peca)).isEqualTo(1);
    assertThat(contar("ordens_servico_pecas")).isOne();
    assertThat(contar("movimentacoes_estoque")).isOne();
  }

  @RepeatedTest(5)
  void shouldSumBothItemsWhenTwoInclusionsHitTheSameOrder() throws Exception {
    long primeiro = servico("100.00", true);
    long segundo = peca("25.00", 5, true);

    List<Integer> respostas =
        emParalelo(() -> incluirServico(os, primeiro, 1), () -> incluirPeca(os, segundo, 2));

    assertThat(respostas).containsExactly(201, 201);
    assertThat(coluna(os, "subtotal_servicos")).isEqualByComparingTo("100.00");
    assertThat(coluna(os, "subtotal_pecas")).isEqualByComparingTo("50.00");
    assertThat(coluna(os, "valor_total")).isEqualByComparingTo("150.00");
  }

  @RepeatedTest(5)
  void shouldRefuseOneWhenDiscountAndRemovalCannotBothHold() throws Exception {
    incluirServico(os, servico("200.00", true), 1).andExpect(status().isCreated());
    String json =
        incluirServico(os, servico("300.00", true), 1)
            .andReturn()
            .getResponse()
            .getContentAsString();
    long item = JsonPath.<Integer>read(json, "$.itensServico[1].id");

    List<Integer> respostas =
        emParalelo(() -> descontar(os, "300"), () -> removerServico(os, item));

    assertThat(respostas.stream().filter(codigo -> codigo == 422)).hasSize(1);
    assertThat(respostas.stream().filter(codigo -> codigo < 300)).hasSize(1);
    assertThat(coluna(os, "valor_total")).isNotNegative();
    assertThat(coluna(os, "valor_total"))
        .isEqualByComparingTo(coluna(os, "subtotal_servicos").subtract(coluna(os, "desconto")));
  }

  @Test
  void shouldKeepNothingWhenExitMovementCannotBeSaved() throws Exception {
    long peca = peca("25.00", 10, true);
    falharAoGravar("Uso na OS%");

    incluirPeca(os, peca, 3).andExpect(status().is5xxServerError());

    assertThat(contar("ordens_servico_pecas")).isZero();
    assertThat(contar("movimentacoes_estoque")).isZero();
    assertThat(saldo(peca)).isEqualTo(10);
    assertThat(coluna(os, "valor_total")).isEqualByComparingTo("0.00");
  }

  @Test
  void shouldKeepItemWhenReversalMovementCannotBeSaved() throws Exception {
    long peca = peca("25.00", 10, true);
    String json = incluirPeca(os, peca, 3).andReturn().getResponse().getContentAsString();
    long item = JsonPath.<Integer>read(json, "$.itensPecas[0].id");
    falharAoGravar("Estorno da OS%");

    removerPeca(os, item).andExpect(status().is5xxServerError());

    assertThat(contar("ordens_servico_pecas")).isOne();
    assertThat(contar("movimentacoes_estoque")).isOne();
    assertThat(saldo(peca)).isEqualTo(7);
    assertThat(coluna(os, "valor_total")).isEqualByComparingTo("75.00");
  }

  @Test
  void shouldReturn409AndWriteNothingWhenOrderLockIsHeldTooLong() throws Exception {
    long servico = servico("80.00", true);

    try (Connection conexao = dataSource.getConnection()) {
      conexao.setAutoCommit(false);
      try (PreparedStatement trava =
          conexao.prepareStatement("SELECT id FROM ordens_servico WHERE id = ? FOR UPDATE")) {
        trava.setLong(1, os);
        trava.executeQuery();

        incluirServico(os, servico, 1)
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.codigo").value("GRAVACAO_SIMULTANEA"));
      } finally {
        conexao.rollback();
      }
    }

    assertThat(contar("ordens_servico_servicos")).isZero();
  }

  private void falharAoGravar(String motivo) {
    jdbcTemplate.execute(
        "ALTER TABLE movimentacoes_estoque ADD CONSTRAINT %s CHECK (motivo NOT LIKE '%s')"
            .formatted(RESTRICAO, motivo));
    restricaoCriada = true;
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
