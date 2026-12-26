package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.math.BigDecimal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;

/** Fluxo critico do resumo (F52): login real, parcelas geradas pela API e resumo. */
class ParcelaResumoFluxoIT extends OrdemServicoItemSuporte {

  private static final String RESUMO = "/api/v1/parcelas/resumo";

  @Autowired private PasswordEncoder passwordEncoder;

  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldReflectGeneratedInstallmentsWhenUserLogsInAndReadsSummary() throws Exception {
    jdbcTemplate.update(
        "UPDATE usuarios SET senha_hash = ? WHERE id = 3",
        passwordEncoder.encode("senha-ficticia-123"));
    String login =
        mockMvc
            .perform(
                post("/api/v1/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"email\":\"ana@oficina.test\",\"senha\":\"senha-ficticia-123\"}"))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();
    String bearer = "Bearer " + JsonPath.read(login, "$.token");
    long ordem = novaOs("FINALIZADA");
    jdbcTemplate.update(
        "UPDATE ordens_servico SET valor_total = ? WHERE id = ?", new BigDecimal("100.00"), ordem);
    mockMvc
        .perform(
            post(URL + ordem + "/parcelas")
                .header("Authorization", bearer)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"numeroParcelas\":3,\"periodicidade\":\"SEMANAL\"}"))
        .andExpect(status().isCreated());
    // uma parcela vai para o passado, com pagamento parcial
    jdbcTemplate.update(
        "UPDATE parcelas SET data_vencimento = '2000-01-01' WHERE ordem_id = ? AND numero = 1",
        ordem);
    jdbcTemplate.update(
        "INSERT INTO pagamentos (parcela_id, valor, forma_pagamento, data_pagamento) "
            + "SELECT id, 10.00, 'PIX', CURRENT_DATE FROM parcelas WHERE ordem_id = ? AND numero = 1",
        ordem);

    String resumo =
        mockMvc
            .perform(get(RESUMO).header("Authorization", bearer))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

    // 100.00 em 3 = 33.33 + 33.33 + 33.34; a primeira (33.33) tem 10.00 pagos
    assertThat(resumo)
        .isEqualTo("{\"totalAReceber\":90.00,\"totalEmAtraso\":23.33,\"quantidadeEmAberto\":3}");
  }
}
