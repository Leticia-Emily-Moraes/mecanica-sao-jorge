package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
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

/** Rotas de status e de transicoes da OS (F20) contra MySQL 8.4 real. Dados ficticios. */
@ExtendWith(OutputCaptureExtension.class)
class OrdemServicoStatusIT extends OrdemServicoItemSuporte {

  private static final Map<String, List<String>> MATRIZ =
      Map.of(
          "ABERTA", List.of("EM_ANALISE", "CANCELADA"),
          "EM_ANALISE", List.of("AGUARDANDO_PECA", "EM_ANDAMENTO", "CANCELADA"),
          "AGUARDANDO_PECA", List.of("EM_ANDAMENTO", "CANCELADA"),
          "EM_ANDAMENTO", List.of("AGUARDANDO_PECA", "FINALIZADA", "CANCELADA"),
          "FINALIZADA", List.of("ENTREGUE"),
          "ENTREGUE", List.of(),
          "CANCELADA", List.of());

  @Autowired private JwtEncoder jwtEncoder;

  @ParameterizedTest
  @CsvSource({
    "ABERTA, EM_ANALISE",
    "AGUARDANDO_PECA, EM_ANDAMENTO",
    "EM_ANDAMENTO, AGUARDANDO_PECA",
    "ABERTA, CANCELADA",
    "EM_ANALISE, CANCELADA",
    "AGUARDANDO_PECA, CANCELADA",
    "EM_ANDAMENTO, CANCELADA"
  })
  void shouldPersistNewStatusWhenTransitionIsAllowed(String origem, String destino)
      throws Exception {
    long ordem = novaOs(origem);

    mudar(ordem, destino)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(ordem))
        .andExpect(jsonPath("$.status").value(destino));

    assertThat(statusNoBanco(ordem)).isEqualTo(destino);
  }

  @ParameterizedTest
  @CsvSource({
    "ABERTA, FINALIZADA",
    "EM_ANDAMENTO, EM_ANDAMENTO",
    "FINALIZADA, CANCELADA",
    "ENTREGUE, CANCELADA",
    "CANCELADA, CANCELADA"
  })
  void shouldReturn422AndKeepStatusWhenTransitionIsNotAllowed(String origem, String destino)
      throws Exception {
    long ordem = novaOs(origem);

    mudar(ordem, destino)
        .andExpect(status().is(422))
        .andExpect(jsonPath("$.codigo").value("OS_TRANSICAO_INVALIDA"))
        .andExpect(jsonPath("$.mensagem").value("Transição de status inválida"));

    assertThat(statusNoBanco(ordem)).isEqualTo(origem);
    assertThat(contar("movimentacoes_estoque")).isZero();
  }

  @Test
  void shouldAcceptExactlyTheListedStatusesWhenAllPairsAreSent() throws Exception {
    for (String origem : MATRIZ.keySet()) {
      assertThat(transicoes(novaOs(origem)))
          .as("GET de %s", origem)
          .containsExactlyElementsOf(MATRIZ.get(origem));
      for (String destino : MATRIZ.keySet()) {
        long ordem = novaOs(origem);
        boolean aceita = MATRIZ.get(origem).contains(destino);

        mudar(ordem, destino).andExpect(status().is(aceita ? 200 : 422));

        assertThat(statusNoBanco(ordem))
            .as("%s -> %s", origem, destino)
            .isEqualTo(aceita ? destino : origem);
      }
    }
  }

  @Test
  void shouldReturn404AndWriteNothingWhenOrderDoesNotExist() throws Exception {
    mudar(999999, "EM_ANALISE")
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("ORDEM_SERVICO_NAO_ENCONTRADA"));
    mockMvc
        .perform(get(URL + 999999 + "/transicoes").with(usuario()))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("ORDEM_SERVICO_NAO_ENCONTRADA"));

    assertThat(statusNoBanco(os)).isEqualTo("ABERTA");
    assertThat(contar("movimentacoes_estoque")).isZero();
  }

  @ParameterizedTest
  @ValueSource(
      strings = {
        "{}",
        "{\"status\":null}",
        "{\"status\":\"PAGO\"}",
        "{\"status\":\"em_analise\"}",
        "{\"status\":1}",
        "{\"status\":{\"nome\":\"EM_ANALISE\"}}",
        "{\"status\":[\"EM_ANALISE\"]}"
      })
  void shouldReturn400OnStatusFieldWhenValueIsMissingOrOutsideEnum(String corpo) throws Exception {
    enviar(patch(URL + os + "/status"), corpo)
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros[0].campo").value("status"));

    assertThat(statusNoBanco(os)).isEqualTo("ABERTA");
  }

  @ParameterizedTest
  @ValueSource(strings = {"", "null"})
  void shouldReturn400OnStatusFieldWhenBodyIsAbsent(String corpo) throws Exception {
    enviar(patch(URL + os + "/status"), corpo)
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros[0].campo").value("status"))
        .andExpect(jsonPath("$.erros[0].chave").value("os.form.status.invalido"));

    assertThat(statusNoBanco(os)).isEqualTo("ABERTA");
  }

  @ParameterizedTest
  @ValueSource(strings = {"{\"status\":", "   "})
  void shouldReturn400AsInvalidBodyWhenJsonIsMalformed(String corpo) throws Exception {
    enviar(patch(URL + os + "/status"), corpo)
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("CORPO_INVALIDO"));

    assertThat(statusNoBanco(os)).isEqualTo("ABERTA");
  }

  @Test
  void shouldKeepBodyRequiredInOpenApiWhenDocsAreRead() throws Exception {
    mockMvc
        .perform(get("/v3/api-docs").with(usuario()))
        .andExpect(status().isOk())
        .andExpect(
            jsonPath("$.paths['/api/v1/ordens-servico/{id}/status'].patch.requestBody.required")
                .value(true));
  }

  @Test
  void shouldReturn401AndKeepStatusWhenTokenIsExpired() throws Exception {
    String expirado = "Bearer " + token(-1);

    mockMvc
        .perform(
            patch(URL + os + "/status")
                .header(HttpHeaders.AUTHORIZATION, expirado)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"CANCELADA\"}"))
        .andExpect(status().isUnauthorized());
    mockMvc
        .perform(get(URL + os + "/transicoes").header(HttpHeaders.AUTHORIZATION, expirado))
        .andExpect(status().isUnauthorized());

    assertThat(statusNoBanco(os)).isEqualTo("ABERTA");
    assertThat(contar("movimentacoes_estoque")).isZero();
  }

  @Test
  void shouldAcceptTokenOfSameShapeWhenItIsStillValid() throws Exception {
    String valido = "Bearer " + token(1);

    mockMvc
        .perform(get(URL + os + "/transicoes").header(HttpHeaders.AUTHORIZATION, valido))
        .andExpect(status().isOk());
    mockMvc
        .perform(
            patch(URL + os + "/status")
                .header(HttpHeaders.AUTHORIZATION, valido)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"CANCELADA\"}"))
        .andExpect(status().isOk());
  }

  /** Token real, assinado com a chave da aplicacao, do usuario ativo 3. */
  private String token(long horasDeValidade) {
    Instant agora = Instant.now();
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .subject("3")
            .issuedAt(agora.minus(2, ChronoUnit.HOURS))
            .expiresAt(agora.plus(horasDeValidade, ChronoUnit.HOURS))
            .build();
    return jwtEncoder
        .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
        .getTokenValue();
  }

  @Test
  void shouldIgnoreUnknownFieldWhenBodyHasExtras() throws Exception {
    enviar(patch(URL + os + "/status"), "{\"status\":\"EM_ANALISE\",\"parcelas\":3}")
        .andExpect(status().isOk());
  }

  @ParameterizedTest
  @ValueSource(strings = {"0", "-1", "abc"})
  void shouldReturn400WhenIdIsInvalid(String id) throws Exception {
    enviar(patch(URL + id + "/status"), "{\"status\":\"EM_ANALISE\"}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("PARAMETRO_INVALIDO"));
    mockMvc
        .perform(get(URL + id + "/transicoes").with(usuario()))
        .andExpect(status().isBadRequest());
  }

  @ParameterizedTest
  @ValueSource(strings = {"", "Bearer token-invalido"})
  void shouldReturn401AndWriteNothingWhenTokenIsNotValid(String autorizacao) throws Exception {
    mockMvc
        .perform(
            patch(URL + os + "/status")
                .header(HttpHeaders.AUTHORIZATION, autorizacao)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"CANCELADA\"}"))
        .andExpect(status().isUnauthorized());
    mockMvc
        .perform(get(URL + os + "/transicoes").header(HttpHeaders.AUTHORIZATION, autorizacao))
        .andExpect(status().isUnauthorized());

    assertThat(statusNoBanco(os)).isEqualTo("ABERTA");
    assertThat(contar("movimentacoes_estoque")).isZero();
  }

  @Test
  void shouldKeepItemsTotalsAndStockWhenTransitionIsCommon() throws Exception {
    long peca = peca("25.00", 10, true);
    incluirServico(os, servico("80.00", true), 2).andExpect(status().isCreated());
    incluirPeca(os, peca, 3).andExpect(status().isCreated());
    descontar(os, "10").andExpect(status().isOk());
    String antes = detalhar(os).andReturn().getResponse().getContentAsString();
    int movimentacoes = contar("movimentacoes_estoque");

    String depois =
        mudar(os, "EM_ANALISE")
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

    for (String campo :
        List.of(
            "itensServico",
            "itensPecas",
            "subtotalServicos",
            "subtotalPecas",
            "desconto",
            "valorTotal")) {
      assertThat((Object) JsonPath.read(depois, "$." + campo))
          .as(campo)
          .isEqualTo(JsonPath.read(antes, "$." + campo));
    }
    assertThat(contar("movimentacoes_estoque")).isEqualTo(movimentacoes);
    assertThat(saldo(peca)).isEqualTo(7);
  }

  @Test
  void shouldReturnPartsToStockWhenRunningOrderIsCanceled() throws Exception {
    long pecaA = peca("25.00", 10, true);
    long pecaB = peca("40.00", 4, true);
    incluirPeca(os, pecaA, 1).andExpect(status().isCreated());
    incluirPeca(os, pecaB, 1).andExpect(status().isCreated());
    incluirPeca(os, pecaA, 1).andExpect(status().isCreated());
    jdbcTemplate.update("UPDATE ordens_servico SET status = 'EM_ANDAMENTO' WHERE id = ?", os);
    jdbcTemplate.update("UPDATE pecas SET ativo = FALSE WHERE id = ?", pecaB);
    assertThat(saldo(pecaA)).isEqualTo(8);
    assertThat(saldo(pecaB)).isEqualTo(3);

    mudar(os, "CANCELADA")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("CANCELADA"))
        .andExpect(jsonPath("$.itensPecas.length()").value(3));

    assertThat(saldo(pecaA)).isEqualTo(10);
    assertThat(saldo(pecaB)).isEqualTo(4);
    assertThat(
            jdbcTemplate.queryForList(
                "SELECT CONCAT_WS('|', peca_id, quantidade, motivo, usuario_id) "
                    + "FROM movimentacoes_estoque WHERE tipo = 'AJUSTE' AND ordem_id = ? "
                    + "ORDER BY peca_id",
                String.class,
                os))
        .containsExactly(
            pecaA + "|2|Cancelamento da OS " + os + "|3",
            pecaB + "|1|Cancelamento da OS " + os + "|3");
    assertThat(sobrasDeEstoque()).isZero();
  }

  @Test
  void shouldShowReasonWithoutPersonalDataWhenPartHistoryIsRead() throws Exception {
    long peca = peca("25.00", 10, true);
    incluirPeca(os, peca, 2).andExpect(status().isCreated());
    mudar(os, "CANCELADA").andExpect(status().isOk());

    String historico =
        mockMvc
            .perform(get("/api/v1/pecas/" + peca + "/movimentacoes").with(usuario()))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

    List<String> motivos = JsonPath.read(historico, "$.itens[?(@.tipo == 'AJUSTE')].motivo");
    assertThat(motivos).containsExactly("Cancelamento da OS " + os);
    assertThat(motivos.get(0)).doesNotContain(NOME_CLIENTE, PLACA, "11900000000", "12345678909");
  }

  @Test
  void shouldCreateNoMovementWhenCanceledOrderHasOnlyServices() throws Exception {
    incluirServico(os, servico("80.00", true), 1).andExpect(status().isCreated());

    mudar(os, "CANCELADA").andExpect(status().isOk());

    assertThat(statusNoBanco(os)).isEqualTo("CANCELADA");
    assertThat(contar("movimentacoes_estoque")).isZero();
  }

  @Test
  void shouldNotReturnPartsTwiceWhenCanceledOrderIsCanceledAgain() throws Exception {
    long peca = peca("25.00", 10, true);
    incluirPeca(os, peca, 2).andExpect(status().isCreated());
    mudar(os, "CANCELADA").andExpect(status().isOk());
    int movimentacoes = contar("movimentacoes_estoque");

    mudar(os, "CANCELADA").andExpect(status().is(422));

    assertThat(saldo(peca)).isEqualTo(10);
    assertThat(contar("movimentacoes_estoque")).isEqualTo(movimentacoes);
  }

  @Test
  void shouldLogOnlyIdStatusesAndResultWhenTransitionIsTried(CapturedOutput saida)
      throws Exception {
    long peca = peca("25.00", 10, true);
    incluirPeca(os, peca, 1).andExpect(status().isCreated());
    int inicio = saida.getOut().length();

    mudar(os, "FINALIZADA").andExpect(status().is(422));
    mudar(os, "CANCELADA").andExpect(status().isOk());

    String log = saida.getOut().substring(inicio);
    assertThat(log)
        .contains(
            "ordens-servico.status ordemId="
                + os
                + " origem=ABERTA destino=FINALIZADA"
                + " resultado=RECUSADA",
            "ordens-servico.status ordemId="
                + os
                + " origem=ABERTA destino=CANCELADA"
                + " resultado=ACEITA")
        .doesNotContain(NOME_CLIENTE, PLACA, "11900000000", "12345678909", "maria@oficina.test");
  }

  ResultActions mudar(long ordem, String destino) throws Exception {
    return enviar(patch(URL + ordem + "/status"), "{\"status\":\"" + destino + "\"}");
  }

  private List<String> transicoes(long ordem) throws Exception {
    String json =
        mockMvc
            .perform(get(URL + ordem + "/transicoes").with(usuario()))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();
    return JsonPath.read(json, "$");
  }

  private String statusNoBanco(long ordem) {
    return jdbcTemplate.queryForObject(
        "SELECT status FROM ordens_servico WHERE id = ?", String.class, ordem);
  }

  /** Consulta de auditoria do ADR-062: esperado 0. */
  private int sobrasDeEstoque() {
    return jdbcTemplate
        .queryForList(
            "SELECT m.ordem_id FROM movimentacoes_estoque m "
                + "JOIN ordens_servico o ON o.id = m.ordem_id WHERE o.status = 'CANCELADA' "
                + "GROUP BY m.ordem_id, m.peca_id HAVING SUM(m.quantidade) <> 0")
        .size();
  }
}
