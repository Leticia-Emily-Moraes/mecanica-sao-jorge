package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.web.servlet.ResultActions;

/** Bordas de QA do resumo das parcelas (F52): matriz, permissao, falha e log. Dados ficticios. */
@Import(ParcelaResumoIT.Relogio.class)
@ExtendWith(OutputCaptureExtension.class)
class ParcelaResumoQaIT extends OrdemServicoItemSuporte {

  private static final String PARCELAS = "/api/v1/parcelas";
  private static final String RESUMO = PARCELAS + "/resumo";
  private static final String ONTEM = "2026-11-11";
  private static final String HOJE = "2026-11-12";
  private static final String AMANHA = "2026-11-13";

  @Autowired private JwtEncoder jwtEncoder;

  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldMatchHandComputedTotalsWhenEveryDueDateAndPaymentAreCombined() throws Exception {
    for (String vencimento : List.of(ONTEM, HOJE, AMANHA)) {
      for (String pago : List.of("0", "0.01", "99.99", "100.00", "100.01")) {
        long id = parcela("100.00", vencimento);
        if (!"0".equals(pago)) {
          pagar(id, pago);
        }
      }
    }

    // por vencimento, em aberto: 100.00 + 99.99 + 0.01 = 200.00; so ONTEM esta em atraso
    String resumo = corpo(chamar().andExpect(status().isOk()));
    assertThat(resumo)
        .isEqualTo("{\"totalAReceber\":600.00,\"totalEmAtraso\":200.00,\"quantidadeEmAberto\":9}");

    String lista = corpo(mockMvc.perform(get(PARCELAS + "?size=100").with(usuario())));
    List<Map<String, Object>> itens = JsonPath.read(lista, "$.itens");
    assertThat(itens).hasSize(9);
    assertThat(somar(itens, null)).isEqualByComparingTo("600.00");
    assertThat(somar(itens, "ATRASADO")).isEqualByComparingTo("200.00");
  }

  @Test
  void shouldKeepTwoDecimalsWithoutOverflowWhenTotalsExceedColumnPrecision() throws Exception {
    for (int i = 0; i < 3; i++) {
      parcela("99999999.99", ONTEM);
    }

    assertThat(corpo(chamar()))
        .isEqualTo(
            "{\"totalAReceber\":299999999.97,\"totalEmAtraso\":299999999.97,"
                + "\"quantidadeEmAberto\":3}");
  }

  @Test
  void shouldIgnoreQueryStringWhenHostileParametersAreSent() throws Exception {
    parcela("100.00", AMANHA);

    mockMvc
        .perform(get(RESUMO + "?status=PAGO&page=-1&size=x&q=' OR 1=1 --").with(usuario()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.quantidadeEmAberto").value(1));
  }

  @ParameterizedTest
  @ValueSource(strings = {"POST", "PUT", "PATCH", "DELETE"})
  void shouldReturn405WhenMethodIsNotGet(String metodo) throws Exception {
    mockMvc
        .perform(request(HttpMethod.valueOf(metodo), RESUMO).with(usuario()))
        .andExpect(status().isMethodNotAllowed())
        .andExpect(jsonPath("$.totalAReceber").doesNotExist());
  }

  @Test
  void shouldForbidCachingWhenSummaryIsReturned() throws Exception {
    String cache = chamar().andReturn().getResponse().getHeader("Cache-Control");

    assertThat(cache).contains("no-store");
  }

  @Test
  void shouldReturn401WhenUserIsDeactivatedAfterTokenIssue() throws Exception {
    String token = token("3");
    comToken(token).andExpect(status().isOk());

    jdbcTemplate.update("UPDATE usuarios SET ativo = false WHERE id = 3");

    esperarSemTotais(comToken(token).andExpect(status().isUnauthorized()));
  }

  @ParameterizedTest
  @ValueSource(strings = {"999999", "abc", "' OR 1=1 --"})
  void shouldReturn401WhenTokenSubjectIsNotAnExistingUser(String sub) throws Exception {
    esperarSemTotais(comToken(token(sub)).andExpect(status().isUnauthorized()));
  }

  /** O ultimo caso e um token sem assinatura (alg none) com o sub de um usuario real. */
  @ParameterizedTest
  @ValueSource(
      strings = {
        "Bearer abc",
        "Bearer a.b.c",
        "Basic YW5hOnNlbmhh",
        "Bearer eyJhbGciOiJub25lIn0.eyJzdWIiOiIzIn0."
      })
  void shouldReturn401WhenAuthorizationHeaderIsMalformed(String cabecalho) throws Exception {
    parcela("100.00", AMANHA);

    esperarSemTotais(
        mockMvc
            .perform(get(RESUMO).header("Authorization", cabecalho))
            .andExpect(status().isUnauthorized()));
  }

  @Test
  void shouldReturn500InStandardFormatWhenDatabaseFailsDuringAuthentication() throws Exception {
    parcela("100.00", AMANHA);
    String token = token("3");
    jdbcTemplate.execute("RENAME TABLE usuarios TO usuarios_fora");
    try {
      String corpo = corpo(comToken(token).andExpect(status().isInternalServerError()));

      assertThat(corpo)
          .contains("\"mensagem\":\"Erro interno inesperado\"")
          .doesNotContain("totalAReceber", "usuarios", "Exception", "at br.")
          .doesNotContainIgnoringCase("select");
    } finally {
      jdbcTemplate.execute("RENAME TABLE usuarios_fora TO usuarios");
    }
  }

  @Test
  void shouldLogOnlyCountAndUserIdWhenSummaryIsRequested(CapturedOutput saida) throws Exception {
    parcela("100.00", AMANHA);
    String token = token("3");

    comToken(token).andExpect(status().isOk());

    assertThat(saida.getAll())
        .contains("parcelas.resumir quantidade=1 usuarioId=3")
        .doesNotContain(token, "ana@oficina.test", "Ana Ficticia", NOME_CLIENTE);
  }

  @Test
  void shouldNotLogPersonalDataWhenQueryFails(CapturedOutput saida) throws Exception {
    parcela("100.00", AMANHA);
    String token = token("3");
    jdbcTemplate.execute("RENAME TABLE pagamentos TO pagamentos_fora");
    try {
      comToken(token).andExpect(status().isInternalServerError());

      assertThat(saida.getAll())
          .contains("Erro inesperado excecao=", "path=" + RESUMO)
          .doesNotContain(token, "ana@oficina.test", "Ana Ficticia", NOME_CLIENTE);
    } finally {
      jdbcTemplate.execute("RENAME TABLE pagamentos_fora TO pagamentos");
    }
  }

  @Test
  void shouldDescribeThreeFieldsWhenResponseSchemaIsRead() throws Exception {
    mockMvc
        .perform(get("/v3/api-docs"))
        .andExpect(
            jsonPath("$.components.schemas.ParcelaResumoResponse.properties.totalAReceber.type")
                .value("number"))
        .andExpect(
            jsonPath("$.components.schemas.ParcelaResumoResponse.properties.totalEmAtraso.type")
                .value("number"))
        .andExpect(
            jsonPath(
                    "$.components.schemas.ParcelaResumoResponse.properties.quantidadeEmAberto.type")
                .value("integer"));
  }

  private ResultActions chamar() throws Exception {
    return mockMvc.perform(get(RESUMO).with(usuario()));
  }

  private ResultActions comToken(String token) throws Exception {
    return mockMvc.perform(get(RESUMO).header("Authorization", "Bearer " + token));
  }

  private String token(String sub) {
    Instant agora = Instant.now();
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .subject(sub)
            .issuedAt(agora)
            .expiresAt(agora.plus(1, ChronoUnit.HOURS))
            .build();
    return jwtEncoder
        .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
        .getTokenValue();
  }

  private static void esperarSemTotais(ResultActions resposta) throws Exception {
    assertThat(corpo(resposta))
        .doesNotContain("totalAReceber", "totalEmAtraso", "quantidadeEmAberto");
  }

  private static BigDecimal somar(List<Map<String, Object>> itens, String status) {
    return itens.stream()
        .filter(item -> status == null || status.equals(item.get("status")))
        .map(item -> new BigDecimal(item.get("saldo").toString()))
        .reduce(BigDecimal.ZERO, BigDecimal::add);
  }

  private static String corpo(ResultActions resposta) throws Exception {
    return resposta.andReturn().getResponse().getContentAsString();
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
