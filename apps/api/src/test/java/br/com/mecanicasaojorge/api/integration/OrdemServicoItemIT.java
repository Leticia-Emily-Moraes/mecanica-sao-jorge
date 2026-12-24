package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import br.com.mecanicasaojorge.api.entity.OrdemServicoPeca;
import br.com.mecanicasaojorge.api.entity.OrdemServicoServico;
import br.com.mecanicasaojorge.api.repository.OrdemServicoPecaRepository;
import br.com.mecanicasaojorge.api.repository.OrdemServicoRepository;
import br.com.mecanicasaojorge.api.repository.OrdemServicoServicoRepository;
import br.com.mecanicasaojorge.api.repository.PecaRepository;
import br.com.mecanicasaojorge.api.repository.ServicoRepository;
import com.jayway.jsonpath.JsonPath;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/** Detalhe, itens e desconto da OS (F19) de ponta a ponta. */
@ExtendWith(OutputCaptureExtension.class)
class OrdemServicoItemIT extends OrdemServicoItemSuporte {

  @Autowired private OrdemServicoRepository ordens;
  @Autowired private OrdemServicoServicoRepository itensServico;
  @Autowired private OrdemServicoPecaRepository itensPeca;
  @Autowired private ServicoRepository servicos;
  @Autowired private PecaRepository pecas;

  @Test
  void shouldReturnDetailWithoutPersonalDataWhenOrderExists() throws Exception {
    incluirServico(os, servico("80.00", true), 1).andExpect(status().isCreated());
    incluirPeca(os, peca("25.00", 10, true), 1).andExpect(status().isCreated());

    String json =
        detalhar(os).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();

    assertThat(chaves(json, "$"))
        .containsExactlyInAnyOrder(
            "id",
            "status",
            "dataAbertura",
            "previsaoEntrega",
            "descricaoProblema",
            "cliente",
            "veiculo",
            "itensServico",
            "itensPecas",
            "subtotalServicos",
            "subtotalPecas",
            "desconto",
            "valorTotal");
    assertThat(chaves(json, "$.cliente")).containsExactlyInAnyOrder("id", "nome");
    assertThat(chaves(json, "$.veiculo"))
        .containsExactlyInAnyOrder("id", "placa", "marca", "modelo");
    assertThat(chaves(json, "$.itensServico[0]"))
        .containsExactlyInAnyOrder(
            "id", "servicoId", "nome", "valorCobrado", "quantidade", "subtotal");
    assertThat(chaves(json, "$.itensPecas[0]"))
        .containsExactlyInAnyOrder(
            "id", "pecaId", "nome", "codigo", "valorUnitarioCobrado", "quantidade", "subtotal");
    assertThat(json)
        .doesNotContain("12345678909", "Rua Ficticia", "11900000000", "maria@", "custo");
  }

  @Test
  void shouldReturn404WhenOrderDoesNotExist() throws Exception {
    long peca = peca("25.00", 10, true);
    for (ResultActions resposta :
        List.of(
            detalhar(999_999),
            incluirServico(999_999, servico("80.00", true), 1),
            incluirPeca(999_999, peca, 1),
            removerServico(999_999, 1),
            removerPeca(999_999, 1),
            descontar(999_999, "0"))) {
      erro(resposta, 404, "ORDEM_SERVICO_NAO_ENCONTRADA", "Ordem de serviço não encontrada");
    }
  }

  @Test
  void shouldReturn401AndWriteNothingWhenTokenIsMissing() throws Exception {
    String item = "{\"servicoId\":%d,\"quantidade\":1}".formatted(servico("80.00", true));
    String itemPeca = "{\"pecaId\":%d,\"quantidade\":1}".formatted(peca("25.00", 10, true));
    for (var requisicao :
        List.of(
            get(URL + os),
            post(URL + os + "/itens-servico").contentType(MediaType.APPLICATION_JSON).content(item),
            post(URL + os + "/itens-pecas")
                .contentType(MediaType.APPLICATION_JSON)
                .content(itemPeca),
            delete(URL + os + "/itens-servico/1"),
            delete(URL + os + "/itens-pecas/1"),
            patch(URL + os + "/desconto")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"desconto\":0}"))) {
      mockMvc.perform(requisicao).andExpect(status().isUnauthorized());
    }

    assertThat(contar("ordens_servico_servicos")).isZero();
    assertThat(contar("ordens_servico_pecas")).isZero();
    assertThat(contar("movimentacoes_estoque")).isZero();
  }

  @Test
  void shouldFreezeCatalogValueAndRecalculateTotalWhenServiceIsAdded() throws Exception {
    long servico = servico("80.00", true);

    enviar(
            post(URL + os + "/itens-servico"),
            "{\"servicoId\":%d,\"quantidade\":2,\"valorCobrado\":1,\"subtotal\":1}"
                .formatted(servico))
        .andExpect(status().isCreated())
        .andExpect(header().string("Location", URL + os))
        .andExpect(jsonPath("$.itensServico[0].valorCobrado").value(80.00))
        .andExpect(jsonPath("$.itensServico[0].subtotal").value(160.00))
        .andExpect(jsonPath("$.subtotalServicos").value(160.00))
        .andExpect(jsonPath("$.valorTotal").value(160.00));

    jdbcTemplate.update("UPDATE servicos SET valor_padrao_mao_obra = 500 WHERE id = ?", servico);
    detalhar(os)
        .andExpect(jsonPath("$.itensServico[0].valorCobrado").value(80.00))
        .andExpect(jsonPath("$.valorTotal").value(160.00));
    assertThat(coluna(os, "valor_total")).isEqualByComparingTo("160.00");
  }

  @Test
  void shouldCreateNewRowWhenSameServiceIsAddedAgain() throws Exception {
    long servico = servico("80.00", true);
    incluirServico(os, servico, 1).andExpect(status().isCreated());

    incluirServico(os, servico, 1).andExpect(jsonPath("$.itensServico.length()").value(2));
  }

  /** O subtotal enviado pela entidade nao chega ao banco: a coluna e gerada (ADR-005). */
  @Test
  void shouldNeverWriteSubtotalWhenItemEntityCarriesOne() throws Exception {
    var ordem = ordens.findById(os).orElseThrow();
    itensServico.saveAndFlush(
        OrdemServicoServico.builder()
            .ordem(ordem)
            .servico(servicos.findById(servico("80.00", true)).orElseThrow())
            .valorCobrado(new BigDecimal("80.00"))
            .quantidade(2)
            .subtotal(new BigDecimal("999.00"))
            .build());
    itensPeca.saveAndFlush(
        OrdemServicoPeca.builder()
            .ordem(ordem)
            .peca(pecas.findById(peca("25.00", 10, true)).orElseThrow())
            .valorUnitarioCobrado(new BigDecimal("25.00"))
            .quantidade(3)
            .subtotal(new BigDecimal("999.00"))
            .build());

    assertThat(subtotalGravado("ordens_servico_servicos")).isEqualByComparingTo("160.00");
    assertThat(subtotalGravado("ordens_servico_pecas")).isEqualByComparingTo("75.00");
  }

  @Test
  void shouldRejectInactiveOrMissingCatalogItem() throws Exception {
    erro(incluirServico(os, servico("80.00", false), 1), 422, "SERVICO_INATIVO", "Serviço inativo");
    erro(incluirPeca(os, peca("25.00", 10, false), 1), 422, "PECA_INATIVA", "Peça inativa");
    incluirServico(os, 999_999, 1)
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("SERVICO_NAO_ENCONTRADO"));
    incluirPeca(os, 999_999, 1)
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("PECA_NAO_ENCONTRADA"));

    assertThat(contar("ordens_servico_servicos")).isZero();
    assertThat(contar("ordens_servico_pecas")).isZero();
  }

  @ParameterizedTest
  @ValueSource(strings = {"0", "-1", "1.5", "\"2\"", "null"})
  void shouldReturn400OnQuantityFieldWhenItIsNotAPositiveInteger(String quantidade)
      throws Exception {
    String servico = "{\"servicoId\":%d,\"quantidade\":%s}";
    String peca = "{\"pecaId\":%d,\"quantidade\":%s}";
    for (ResultActions resposta :
        List.of(
            enviar(
                post(URL + os + "/itens-servico"),
                servico.formatted(servico("80.00", true), quantidade)),
            enviar(
                post(URL + os + "/itens-pecas"),
                peca.formatted(peca("25.00", 10, true), quantidade)))) {
      resposta
          .andExpect(status().isBadRequest())
          .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
          .andExpect(jsonPath("$.erros[0].campo").value("quantidade"));
    }

    assertThat(contar("ordens_servico_servicos")).isZero();
    assertThat(contar("ordens_servico_pecas")).isZero();
  }

  @Test
  void shouldWriteExitMovementAndLowerStockWhenPartIsAdded() throws Exception {
    long peca = peca("25.00", 10, true);

    incluirPeca(os, peca, 3)
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.itensPecas[0].valorUnitarioCobrado").value(25.00))
        .andExpect(jsonPath("$.itensPecas[0].subtotal").value(75.00))
        .andExpect(jsonPath("$.valorTotal").value(75.00));

    assertThat(saldo(peca)).isEqualTo(7);
    assertThat(movimentacoes())
        .singleElement()
        .satisfies(
            movimento -> {
              assertThat(movimento.get("tipo")).isEqualTo("SAIDA");
              assertThat(movimento.get("quantidade")).isEqualTo(-3);
              assertThat(movimento.get("motivo")).isEqualTo("Uso na OS " + os);
              assertThat(((Number) movimento.get("ordem_id")).longValue()).isEqualTo(os);
            });

    jdbcTemplate.update("UPDATE pecas SET preco_venda = 900 WHERE id = ?", peca);
    detalhar(os)
        .andExpect(jsonPath("$.itensPecas[0].valorUnitarioCobrado").value(25.00))
        .andExpect(jsonPath("$.valorTotal").value(75.00));
  }

  @Test
  void shouldRejectAndWriteNothingWhenStockIsInsufficient() throws Exception {
    long peca = peca("25.00", 2, true);

    erro(incluirPeca(os, peca, 3), 422, "ESTOQUE_INSUFICIENTE", "Estoque insuficiente");

    assertThat(saldo(peca)).isEqualTo(2);
    assertThat(contar("ordens_servico_pecas")).isZero();
    assertThat(contar("movimentacoes_estoque")).isZero();
  }

  @Test
  void shouldApplyDiscountAndKeepPreviousOneWhenNewValueIsInvalid() throws Exception {
    incluirServico(os, servico("250.00", true), 2).andExpect(status().isCreated());

    descontar(os, "50")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.desconto").value(50.00))
        .andExpect(jsonPath("$.valorTotal").value(450.00));
    for (String invalido : new String[] {"-1", "10.001", "\"10\"", "null"}) {
      descontar(os, invalido)
          .andExpect(status().isBadRequest())
          .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
          .andExpect(jsonPath("$.erros[0].campo").value("desconto"));
    }
    erro(
        descontar(os, "500.01"),
        422,
        "OS_DESCONTO_MAIOR_QUE_ITENS",
        "Desconto maior que o total dos itens");

    assertThat(coluna(os, "desconto")).isEqualByComparingTo("50.00");
    assertThat(coluna(os, "valor_total")).isEqualByComparingTo("450.00");
  }

  @Test
  void shouldAcceptOnlyZeroDiscountWhenOrderHasNoItems() throws Exception {
    descontar(os, "0.01").andExpect(status().isUnprocessableContent());

    descontar(os, "0").andExpect(status().isOk()).andExpect(jsonPath("$.valorTotal").value(0.00));
  }

  @Test
  void shouldReverseStockWhenPartItemIsRemoved() throws Exception {
    long peca = peca("25.00", 10, true);
    long item = idDoItem(incluirPeca(os, peca, 3), "$.itensPecas[0].id");

    removerPeca(os, item).andExpect(status().isNoContent());

    assertThat(saldo(peca)).isEqualTo(10);
    assertThat(coluna(os, "valor_total")).isEqualByComparingTo("0.00");
    assertThat(contar("ordens_servico_pecas")).isZero();
    assertThat(movimentacoes())
        .extracting(m -> m.get("tipo"), m -> m.get("quantidade"), m -> m.get("motivo"))
        .containsExactly(
            org.assertj.core.groups.Tuple.tuple("SAIDA", -3, "Uso na OS " + os),
            org.assertj.core.groups.Tuple.tuple("ENTRADA", 3, "Estorno da OS " + os));
    assertThat(movimentacoes())
        .allSatisfy(m -> assertThat(((Number) m.get("ordem_id")).longValue()).isEqualTo(os));
  }

  @Test
  void shouldNotWriteMovementWhenServiceItemIsRemoved() throws Exception {
    long item = idDoItem(incluirServico(os, servico("80.00", true), 1), "$.itensServico[0].id");

    removerServico(os, item).andExpect(status().isNoContent());

    assertThat(coluna(os, "valor_total")).isEqualByComparingTo("0.00");
    assertThat(contar("movimentacoes_estoque")).isZero();
  }

  @Test
  void shouldRefuseRemovalWhenDiscountWouldExceedRemainingItems() throws Exception {
    long peca = peca("300.00", 5, true);
    incluirServico(os, servico("200.00", true), 1).andExpect(status().isCreated());
    long item = idDoItem(incluirPeca(os, peca, 1), "$.itensPecas[0].id");
    descontar(os, "300").andExpect(status().isOk());

    erro(
        removerPeca(os, item),
        422,
        "OS_DESCONTO_IMPEDE_REMOCAO",
        "Reduza o desconto antes de remover o item");

    assertThat(saldo(peca)).isEqualTo(4);
    assertThat(contar("ordens_servico_pecas")).isOne();
    assertThat(contar("movimentacoes_estoque")).isOne();
    assertThat(coluna(os, "valor_total")).isEqualByComparingTo("200.00");
  }

  @Test
  void shouldReturn404WhenItemDoesNotExistOrBelongsToAnotherOrder() throws Exception {
    long outra = novaOs("ABERTA");
    long servico = idDoItem(incluirServico(os, servico("8.00", true), 1), "$.itensServico[0].id");
    long peca = idDoItem(incluirPeca(os, peca("25.00", 10, true), 1), "$.itensPecas[0].id");

    for (ResultActions resposta :
        List.of(
            removerServico(os, 999_999),
            removerPeca(os, 999_999),
            removerServico(outra, servico),
            removerPeca(outra, peca))) {
      erro(resposta, 404, "OS_ITEM_NAO_ENCONTRADO", "Item não encontrado nesta OS");
    }

    assertThat(contar("ordens_servico_servicos")).isOne();
    assertThat(contar("ordens_servico_pecas")).isOne();
  }

  @ParameterizedTest
  @ValueSource(strings = {"FINALIZADA", "ENTREGUE", "CANCELADA"})
  void shouldReturn409AndWriteNothingWhenStatusIsNotEditable(String situacao) throws Exception {
    long peca = peca("25.00", 10, true);
    long itemServico =
        idDoItem(incluirServico(os, servico("80.00", true), 1), "$.itensServico[0].id");
    long itemPeca = idDoItem(incluirPeca(os, peca, 1), "$.itensPecas[0].id");
    jdbcTemplate.update("UPDATE ordens_servico SET status = ? WHERE id = ?", situacao, os);

    for (ResultActions resposta :
        List.of(
            incluirServico(os, servico("80.00", true), 1),
            incluirPeca(os, peca, 1),
            removerServico(os, itemServico),
            removerPeca(os, itemPeca),
            descontar(os, "1"))) {
      erro(resposta, 409, "OS_STATUS_NAO_EDITAVEL", "OS não pode ser alterada no status atual");
    }

    assertThat(saldo(peca)).isEqualTo(9);
    assertThat(contar("ordens_servico_servicos")).isOne();
    assertThat(contar("ordens_servico_pecas")).isOne();
    assertThat(contar("movimentacoes_estoque")).isOne();
    assertThat(coluna(os, "valor_total")).isEqualByComparingTo("105.00");
    detalhar(os).andExpect(status().isOk()).andExpect(jsonPath("$.status").value(situacao));
  }

  @ParameterizedTest
  @ValueSource(strings = {"ABERTA", "EM_ANALISE", "AGUARDANDO_PECA", "EM_ANDAMENTO"})
  void shouldAcceptChangesWhenStatusIsEditable(String situacao) throws Exception {
    long ordem = novaOs(situacao);

    incluirServico(ordem, servico("80.00", true), 1).andExpect(status().isCreated());
    incluirPeca(ordem, peca("25.00", 10, true), 1).andExpect(status().isCreated());
    descontar(ordem, "5").andExpect(status().isOk());
  }

  @Test
  void shouldReturn422WhenOrderValueWouldNotFitTheColumn() throws Exception {
    erro(
        incluirServico(os, servico("99999999.99", true), 2),
        422,
        "OS_VALOR_ACIMA_DO_LIMITE",
        "Valor da OS acima do limite permitido");

    assertThat(contar("ordens_servico_servicos")).isZero();
  }

  @ParameterizedTest
  @ValueSource(strings = {"0", "-1", "abc"})
  void shouldReturn400WhenPathIdIsInvalid(String id) throws Exception {
    mockMvc
        .perform(get(URL + id).with(usuario()))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("PARAMETRO_INVALIDO"));
  }

  @Test
  void shouldFollowStandardErrorsWhenRequestFormatIsInvalid() throws Exception {
    enviar(post(URL + os + "/itens-servico"), "{")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("CORPO_INVALIDO"));
    enviar(post(URL + os + "/itens-servico"), "{\"quantidade\":1}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("servicoId"));
    enviar(post(URL + os + "/itens-pecas"), "{\"quantidade\":1}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("pecaId"));
    mockMvc
        .perform(
            post(URL + os + "/itens-pecas")
                .with(usuario())
                .contentType(MediaType.TEXT_PLAIN)
                .content("x"))
        .andExpect(status().isUnsupportedMediaType())
        .andExpect(jsonPath("$.codigo").value("TIPO_CONTEUDO_NAO_SUPORTADO"));
    mockMvc
        .perform(delete(URL + os + "/itens-pecas/abc").with(usuario()))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("PARAMETRO_INVALIDO"));
  }

  @Test
  void shouldKeepClientNameAndPlateOutOfLogs(CapturedOutput saida) throws Exception {
    long item = idDoItem(incluirPeca(os, peca("25.00", 10, true), 1), "$.itensPecas[0].id");
    incluirServico(os, servico("80.00", true), 1).andExpect(status().isCreated());
    detalhar(os).andExpect(status().isOk());
    descontar(os, "5").andExpect(status().isOk());
    removerPeca(os, item).andExpect(status().isNoContent());
    incluirPeca(os, peca("25.00", 0, true), 1).andExpect(status().isUnprocessableContent());

    assertThat(saida.getAll())
        .contains("ordens-servico.itens.incluirPeca ordemId=" + os)
        .doesNotContain(NOME_CLIENTE, PLACA);
  }

  private static void erro(ResultActions resposta, int http, String codigo, String mensagem)
      throws Exception {
    resposta
        .andExpect(status().is(http))
        .andExpect(jsonPath("$.codigo").value(codigo))
        .andExpect(jsonPath("$.mensagem").value(mensagem));
  }

  private static java.util.Set<String> chaves(String json, String caminho) {
    return JsonPath.<Map<String, Object>>read(json, caminho).keySet();
  }

  private static long idDoItem(ResultActions resposta, String caminho) throws Exception {
    String json =
        resposta.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
    return JsonPath.<Integer>read(json, caminho);
  }

  private BigDecimal subtotalGravado(String tabela) {
    return jdbcTemplate.queryForObject("SELECT subtotal FROM " + tabela, BigDecimal.class);
  }

  private List<Map<String, Object>> movimentacoes() {
    return jdbcTemplate.queryForList(
        "SELECT tipo, quantidade, motivo, ordem_id FROM movimentacoes_estoque ORDER BY id");
  }
}
