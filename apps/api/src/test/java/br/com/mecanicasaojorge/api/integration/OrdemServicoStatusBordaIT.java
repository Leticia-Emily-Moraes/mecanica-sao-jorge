package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.web.servlet.ResultActions;

/** Bordas da F20 (QA): saldo nos 49 pares, corridas, itens apos cancelar e entrada hostil. */
@ExtendWith(OutputCaptureExtension.class)
class OrdemServicoStatusBordaIT extends OrdemServicoItemSuporte {

  private enum Status {
    ABERTA,
    EM_ANALISE,
    AGUARDANDO_PECA,
    EM_ANDAMENTO,
    FINALIZADA,
    ENTREGUE,
    CANCELADA
  }

  @Autowired private JwtEncoder jwtEncoder;

  @ParameterizedTest
  @EnumSource(Status.class)
  void shouldMoveStockOnlyOnAllowedCancellationWhenEachPairIsSent(Status origem) throws Exception {
    for (Status destino : Status.values()) {
      long peca = peca("25.00", 10, true);
      long ordem = novaOs("ABERTA");
      incluirPeca(ordem, peca, 2).andExpect(status().isCreated());
      jdbcTemplate.update(
          "UPDATE ordens_servico SET status = ? WHERE id = ?", origem.name(), ordem);
      int movimentos = contar("movimentacoes_estoque");
      boolean aceita = permitidos(origem).contains(destino);
      boolean devolve = aceita && destino == Status.CANCELADA;

      ResultActions resposta = mudar(ordem, destino.name());

      resposta.andExpect(status().is(aceita ? 200 : 422));
      if (!aceita) {
        resposta.andExpect(jsonPath("$.mensagem").value("Transição de status inválida"));
      }
      assertThat(statusNoBanco(ordem))
          .as("%s -> %s", origem, destino)
          .isEqualTo(aceita ? destino.name() : origem.name());
      assertThat(saldo(peca)).as("saldo %s -> %s", origem, destino).isEqualTo(devolve ? 10 : 8);
      assertThat(contar("movimentacoes_estoque")).isEqualTo(movimentos + (devolve ? 1 : 0));
    }
  }

  @RepeatedTest(10)
  void shouldReturnPartsOnceWhenEightCancellationsRunTogether() throws Exception {
    long peca = peca("25.00", 10, true);
    incluirPeca(os, peca, 2).andExpect(status().isCreated());

    List<Integer> respostas = emParalelo(Collections.nCopies(8, () -> mudar(os, "CANCELADA")));

    assertThat(respostas).containsOnlyOnce(200);
    assertThat(respostas).allMatch(codigo -> codigo == 200 || codigo == 422);
    assertThat(saldo(peca)).isEqualTo(10);
    assertThat(contar("movimentacoes_estoque")).isEqualTo(2);
  }

  @RepeatedTest(20)
  void shouldKeepStockCoherentWhenCancellationRacesFinishing() throws Exception {
    long peca = peca("25.00", 10, true);
    incluirPeca(os, peca, 2).andExpect(status().isCreated());
    jdbcTemplate.update("UPDATE ordens_servico SET status = 'EM_ANDAMENTO' WHERE id = ?", os);

    List<Integer> respostas =
        emParalelo(List.of(() -> mudar(os, "CANCELADA"), () -> mudar(os, "FINALIZADA")));

    assertThat(respostas).containsExactlyInAnyOrder(200, 422);
    boolean cancelou = respostas.get(0) == 200;
    assertThat(statusNoBanco(os)).isEqualTo(cancelou ? "CANCELADA" : "FINALIZADA");
    assertThat(saldo(peca)).isEqualTo(cancelou ? 10 : 8);
    assertThat(contar("movimentacoes_estoque")).isEqualTo(cancelou ? 2 : 1);
  }

  @RepeatedTest(20)
  void shouldLeaveNoPartOutOfStockWhenCancellationRacesItemInclusion() throws Exception {
    long peca = peca("25.00", 10, true);
    incluirPeca(os, peca, 2).andExpect(status().isCreated());

    List<Integer> respostas =
        emParalelo(List.of(() -> mudar(os, "CANCELADA"), () -> incluirPeca(os, peca, 3)));

    assertThat(respostas.get(0)).isEqualTo(200);
    assertThat(respostas.get(1)).isIn(201, 409);
    assertThat(saldo(peca)).isEqualTo(10);
  }

  @Test
  void shouldRefuseItemChangesAndKeepStockWhenOrderIsCanceled() throws Exception {
    long peca = peca("25.00", 10, true);
    incluirPeca(os, peca, 2).andExpect(status().isCreated());
    long item = ultimoId("ordens_servico_pecas");
    mudar(os, "CANCELADA").andExpect(status().isOk());

    removerPeca(os, item).andExpect(status().isConflict());
    incluirPeca(os, peca, 1).andExpect(status().isConflict());

    assertThat(saldo(peca)).isEqualTo(10);
    assertThat(contar("movimentacoes_estoque")).isEqualTo(2);
  }

  @Test
  void shouldReturn401AndKeepStatusWhenUserIsInactive() throws Exception {
    Instant agora = Instant.now();
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .subject("3")
            .issuedAt(agora)
            .expiresAt(agora.plus(1, ChronoUnit.HOURS))
            .build();
    String token =
        "Bearer "
            + jwtEncoder
                .encode(
                    JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();
    jdbcTemplate.update("UPDATE usuarios SET ativo = FALSE WHERE id = 3");

    mockMvc
        .perform(
            patch(URL + os + "/status")
                .header(HttpHeaders.AUTHORIZATION, token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"CANCELADA\"}"))
        .andExpect(status().isUnauthorized());
    mockMvc
        .perform(get(URL + os + "/transicoes").header(HttpHeaders.AUTHORIZATION, token))
        .andExpect(status().isUnauthorized());

    assertThat(statusNoBanco(os)).isEqualTo("ABERTA");
  }

  @Test
  void shouldNotEchoInputInResponseOrLogWhenStatusHoldsPersonalData(CapturedOutput saida)
      throws Exception {
    int inicio = saida.getOut().length();

    String resposta =
        mudar(os, "Joana Sigilosa 987.654.321-00")
            .andExpect(status().isBadRequest())
            .andReturn()
            .getResponse()
            .getContentAsString();

    assertThat(resposta).doesNotContain("Sigilosa", "987.654.321-00");
    assertThat(saida.getOut().substring(inicio)).doesNotContain("Sigilosa", "987.654.321-00");
  }

  @Test
  void shouldReturn415AndKeepStatusWhenContentTypeIsNotJson() throws Exception {
    mockMvc
        .perform(
            patch(URL + os + "/status")
                .with(usuario())
                .contentType(MediaType.TEXT_PLAIN)
                .content("CANCELADA"))
        .andExpect(status().isUnsupportedMediaType());

    assertThat(statusNoBanco(os)).isEqualTo("ABERTA");
  }

  @Test
  void shouldReturnSameListAsPatchAcceptsWhenOrderIsInAnalysis() throws Exception {
    String json =
        mockMvc
            .perform(get(URL + novaOs("EM_ANALISE") + "/transicoes").with(usuario()))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

    List<String> destinos = JsonPath.read(json, "$");

    assertThat(destinos).containsExactly("AGUARDANDO_PECA", "EM_ANDAMENTO", "CANCELADA");
  }

  private static List<Status> permitidos(Status origem) {
    return switch (origem) {
      case ABERTA -> List.of(Status.EM_ANALISE, Status.CANCELADA);
      case EM_ANALISE -> List.of(Status.AGUARDANDO_PECA, Status.EM_ANDAMENTO, Status.CANCELADA);
      case AGUARDANDO_PECA -> List.of(Status.EM_ANDAMENTO, Status.CANCELADA);
      case EM_ANDAMENTO -> List.of(Status.AGUARDANDO_PECA, Status.FINALIZADA, Status.CANCELADA);
      case FINALIZADA -> List.of(Status.ENTREGUE);
      case ENTREGUE, CANCELADA -> List.of();
    };
  }

  private ResultActions mudar(long ordem, String destino) throws Exception {
    return enviar(patch(URL + ordem + "/status"), "{\"status\":\"" + destino + "\"}");
  }

  private String statusNoBanco(long ordem) {
    return jdbcTemplate.queryForObject(
        "SELECT status FROM ordens_servico WHERE id = ?", String.class, ordem);
  }

  private static List<Integer> emParalelo(List<Callable<ResultActions>> requisicoes)
      throws Exception {
    ExecutorService executor = Executors.newFixedThreadPool(requisicoes.size());
    CountDownLatch largada = new CountDownLatch(1);
    try {
      List<Future<Integer>> tarefas = new ArrayList<>();
      for (Callable<ResultActions> requisicao : requisicoes) {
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
