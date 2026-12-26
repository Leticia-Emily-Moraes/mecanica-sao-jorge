package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.aMapWithSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** QA da F23: origem entre duas OS, entradas hostis e contrato publicado. Dados ficticios. */
class FinanceiroDetalheQaIT extends OrdemServicoItemSuporte {

  private static final String ROTA = "/api/v1/financeiro/";

  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM financeiro");
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldPointToOwnPaymentAndOrderWhenThereAreTwoOrders() throws Exception {
    long primeiroLancamento = receber(os);
    long primeiroPagamento = ultimoId("pagamentos");
    long outraOs = novaOs("ABERTA");
    receber(outraOs);

    mockMvc
        .perform(get(ROTA + primeiroLancamento).with(usuario()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.origem.pagamentoId").value(primeiroPagamento))
        .andExpect(jsonPath("$.origem.ordemServicoId").value(os));
  }

  @ParameterizedTest
  @ValueSource(strings = {"1.5", "1e3", "1 OR 1=1", "1;DROP TABLE financeiro", "<script>"})
  void shouldReturn400WithoutEchoingInputWhenIdIsHostile(String id) throws Exception {
    var resposta =
        mockMvc.perform(get(ROTA + "{id}", id).with(usuario())).andReturn().getResponse();

    assertThat(resposta.getStatus()).isEqualTo(400);
    assertThat(resposta.getContentAsString(StandardCharsets.UTF_8))
        .doesNotContain("Exception", "br.com", "DROP", "<script>", "OR 1=1");
  }

  @Test
  void shouldReturn401ForUnknownIdWhenTokenIsMissing() throws Exception {
    mockMvc.perform(get(ROTA + 999999)).andExpect(status().isUnauthorized());
  }

  @Test
  void shouldReturn401WhenTokenIsForged() throws Exception {
    mockMvc
        .perform(get(ROTA + 1).header("Authorization", "Bearer eyJhbGciOiJub25lIn0.e30."))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void shouldReturn405WhenPostIsSentToEntry() throws Exception {
    mockMvc.perform(post(ROTA + 1).with(usuario())).andExpect(status().isMethodNotAllowed());
  }

  @Test
  void shouldPublishOnlyReadOperationWhenApiDocsAreRead() throws Exception {
    mockMvc
        .perform(get("/v3/api-docs"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.paths['/api/v1/financeiro/{id}']", aMapWithSize(1)))
        .andExpect(jsonPath("$.paths['/api/v1/financeiro/{id}'].get.responses['200']").exists())
        .andExpect(jsonPath("$.paths['/api/v1/financeiro/{id}'].get.responses['400']").exists())
        .andExpect(jsonPath("$.paths['/api/v1/financeiro/{id}'].get.responses['401']").exists())
        .andExpect(jsonPath("$.paths['/api/v1/financeiro/{id}'].get.responses['404']").exists());
  }

  private long receber(long ordem) throws Exception {
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, 1, 1, 100.00, '2099-12-31')",
        ordem);
    enviar(
            post("/api/v1/parcelas/" + ultimoId("parcelas") + "/pagamentos"),
            "{\"valor\":60.00,\"formaPagamento\":\"PIX\",\"data\":\"2026-11-05\"}")
        .andExpect(status().isCreated());
    return ultimoId("financeiro");
  }
}
