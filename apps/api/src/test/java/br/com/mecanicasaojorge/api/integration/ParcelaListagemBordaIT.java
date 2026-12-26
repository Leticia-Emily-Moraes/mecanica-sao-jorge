package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManagerFactory;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.test.web.servlet.ResultActions;

/** Casos de borda do QA da lista de parcelas (F07a), com relogio fixo. Dados ficticios. */
@Import(ParcelaListagemBordaIT.Relogio.class)
@ExtendWith(OutputCaptureExtension.class)
class ParcelaListagemBordaIT extends OrdemServicoItemSuporte {

  private static final String PARCELAS = "/api/v1/parcelas";

  @TestConfiguration
  static class Relogio {

    @Bean
    @Primary
    Clock relogioFixo() {
      return Clock.fixed(Instant.parse("2026-11-12T15:00:00Z"), ZoneOffset.UTC)
          .withZone(ZoneId.of("UTC"));
    }
  }

  @Autowired EntityManagerFactory entityManagerFactory;

  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldReturnRemainingItemsWhenLastPageOfFilteredListIsRequested() throws Exception {
    for (int i = 0; i < 3; i++) {
      parcela("100.00", "2026-11-01");
    }
    List<Long> pendentes = new ArrayList<>();
    for (int i = 0; i < 22; i++) {
      pendentes.add(parcela("100.00", "2026-12-01"));
    }

    List<Long> vistos = new ArrayList<>();
    for (int pagina = 0; pagina < 3; pagina++) {
      vistos.addAll(ids("?status=PENDENTE&size=10&page=" + pagina));
    }

    assertThat(vistos).containsExactlyElementsOf(pendentes);
    listar("?status=ATRASADO&size=2&page=1")
        .andExpect(jsonPath("$.itens.length()").value(1))
        .andExpect(jsonPath("$.totalItens").value(3))
        .andExpect(jsonPath("$.totalPaginas").value(2));
  }

  @Test
  void shouldMatchFilterAndReturnedStatusWhenAllSituationsExist() throws Exception {
    for (String vencimento : List.of("2026-11-11", "2026-11-12", "2026-11-13")) {
      for (String pago : List.of("0", "0.01", "99.99", "100.00", "100.01")) {
        long id = parcela("100.00", vencimento);
        if (!"0".equals(pago)) {
          pagar(id, pago);
        }
      }
    }

    conferirFiltro("PENDENTE", 2);
    conferirFiltro("PARCIAL", 4);
    conferirFiltro("ATRASADO", 3);
    conferirFiltro("PAGO", 6);
    listar("?size=100").andExpect(jsonPath("$.totalItens").value(9));
  }

  @Test
  void shouldUseTwoStatementsWhenPageHasSeveralCustomers() throws Exception {
    for (int i = 0; i < 5; i++) {
      jdbcTemplate.update(
          "INSERT INTO clientes (nome, telefone) VALUES (?, '11900000000')", "Cliente " + i);
      long cliente = ultimoId("clientes");
      jdbcTemplate.update(
          "INSERT INTO ordens_servico (cliente_id, veiculo_id, status) VALUES (?, ?, 'FINALIZADA')",
          cliente,
          veiculoId);
      os = ultimoId("ordens_servico");
      pagar(parcela("100.00", "2026-12-20"), "10.00");
    }
    Statistics estatisticas = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
    estatisticas.setStatisticsEnabled(true);
    estatisticas.clear();

    listar("?size=3").andExpect(jsonPath("$.itens.length()").value(3));

    assertThat(estatisticas.getPrepareStatementCount()).isEqualTo(2);
    estatisticas.setStatisticsEnabled(false);
  }

  @Test
  void shouldReturnEmptyPageWithTotalWhenPageIsBeyondIntegerOffset() throws Exception {
    parcela("100.00", "2026-12-20");

    listar("?page=2147483647&size=100")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.itens").isEmpty())
        .andExpect(jsonPath("$.totalItens").value(1));
  }

  @ParameterizedTest
  @ValueSource(strings = {"?size=99999999999", "?page=abc", "?size=-1"})
  void shouldReturn400WhenNumberIsHostile(String query) throws Exception {
    listar(query).andExpect(status().isBadRequest()).andExpect(jsonPath("$.itens").doesNotExist());
  }

  @Test
  void shouldNotEchoNorLogValueWhenStatusIsHostile(CapturedOutput saida) throws Exception {
    parcela("100.00", "2026-12-20");

    String corpo =
        mockMvc
            .perform(get(PARCELAS).param("status", "x' OR '1'='1 marcadorhostil").with(usuario()))
            .andExpect(status().isBadRequest())
            .andReturn()
            .getResponse()
            .getContentAsString();

    assertThat(corpo).doesNotContain("marcadorhostil", NOME_CLIENTE);
    assertThat(saida.getAll()).doesNotContain("marcadorhostil", NOME_CLIENTE);
  }

  @Test
  void shouldListOpenInstallmentsWhenStatusIsBlank() throws Exception {
    pagar(parcela("100.00", "2026-12-20"), "100.00");
    parcela("100.00", "2026-12-20");

    listar("?status=").andExpect(status().isOk()).andExpect(jsonPath("$.totalItens").value(1));
  }

  @Test
  void shouldKeepDueDateOrderWhenClientSendsSortParameter() throws Exception {
    long tarde = parcela("100.00", "2026-12-20");
    long cedo = parcela("200.00", "2026-11-20");

    assertThat(ids("?sort=id,asc")).containsExactly(cedo, tarde);
  }

  @Test
  void shouldReturn401WithoutDataWhenBearerTokenIsNotValid() throws Exception {
    parcela("100.00", "2026-12-20");

    mockMvc
        .perform(get(PARCELAS).header("Authorization", "Bearer lixo.que.nao.e.jwt"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.itens").doesNotExist());
  }

  private void conferirFiltro(String status, int total) throws Exception {
    listar("?size=100&status=" + status)
        .andExpect(jsonPath("$.totalItens").value(total))
        .andExpect(jsonPath("$.itens[?(@.status != '" + status + "')]").isEmpty());
  }

  private List<Long> ids(String query) throws Exception {
    String corpo = listar(query).andReturn().getResponse().getContentAsString();
    List<Number> ids = JsonPath.read(corpo, "$.itens[*].id");
    return ids.stream().map(Number::longValue).toList();
  }

  private ResultActions listar(String query) throws Exception {
    return mockMvc.perform(get(PARCELAS + query).with(usuario()));
  }

  private long parcela(String valor, String vencimento) {
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, ?, 99, ?, ?)",
        os,
        contar("parcelas") + 1,
        new BigDecimal(valor),
        vencimento);
    return ultimoId("parcelas");
  }

  private void pagar(long parcela, String valor) {
    jdbcTemplate.update(
        "INSERT INTO pagamentos (parcela_id, valor, forma_pagamento, data_pagamento) "
            + "VALUES (?, ?, 'PIX', CURRENT_DATE)",
        parcela,
        new BigDecimal(valor));
  }
}
