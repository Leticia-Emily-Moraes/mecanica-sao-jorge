package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.web.servlet.ResultActions;

/** Resumo das parcelas em aberto (F52, US-RES) contra MySQL real. Dados ficticios. */
@Import(ParcelaResumoIT.Relogio.class)
class ParcelaResumoIT extends OrdemServicoItemSuporte {

  private static final String PARCELAS = "/api/v1/parcelas";
  private static final String RESUMO = PARCELAS + "/resumo";
  private static final String HOJE = "2026-11-12";
  private static final String ONTEM = "2026-11-11";
  private static final String FUTURO = "2026-12-20";

  @TestConfiguration
  static class Relogio {

    /** 23:59 do dia 12 em Sao Paulo, quando em UTC ja e dia 13. */
    @Bean
    @Primary
    Clock relogioFixo() {
      return Clock.fixed(Instant.parse("2026-11-13T02:59:00Z"), ZoneOffset.UTC);
    }
  }

  @Autowired private JwtEncoder jwtEncoder;

  /** O suporte nao limpa parcelas nem pagamentos, e a FK impediria apagar as ordens. */
  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldReturnFrameTotalsWhenOneOfFourInstallmentsIsOverdue() throws Exception {
    parcela("920.00", ONTEM);
    parcela("190.00", FUTURO);
    parcela("600.00", FUTURO);
    parcela("1480.00", FUTURO);

    esperarResumo("3190.00", "920.00", 4);
  }

  @Test
  void shouldSumBalanceWhenInstallmentIsPartiallyPaid() throws Exception {
    long id = parcela("300.00", FUTURO);
    pagar(id, "60.00");
    pagar(id, "40.00");

    esperarResumo("200.00", "0.00", 1);
  }

  @Test
  void shouldCountBalanceAsOverdueWhenPartiallyPaidInstallmentIsPastDue() throws Exception {
    pagar(parcela("300.00", ONTEM), "100.00");

    esperarResumo("200.00", "200.00", 1);
  }

  @Test
  void shouldReturnZerosWhenEveryInstallmentIsPaid() throws Exception {
    pagar(parcela("100.00", ONTEM), "100.00");
    pagar(parcela("100.00", FUTURO), "130.00");

    esperarResumo("0.00", "0.00", 0);
  }

  @Test
  void shouldMatchOpenListWhenInstallmentsSpanSeveralPages() throws Exception {
    for (int i = 0; i < 12; i++) {
      parcela("10.01", ONTEM);
      pagar(parcela("20.02", ONTEM), "5.00");
      parcela("30.03", FUTURO);
      pagar(parcela("40.04", HOJE), "1.50");
      pagar(parcela("50.00", ONTEM), "50.00");
    }

    BigDecimal aReceber = BigDecimal.ZERO;
    BigDecimal emAtraso = BigDecimal.ZERO;
    int paginas = 1;
    int totalItens = 0;
    for (int pagina = 0; pagina < paginas; pagina++) {
      String corpo = corpo(mockMvc.perform(get(PARCELAS + "?page=" + pagina).with(usuario())));
      paginas = JsonPath.read(corpo, "$.totalPaginas");
      totalItens = JsonPath.read(corpo, "$.totalItens");
      List<Map<String, Object>> itens = JsonPath.read(corpo, "$.itens");
      for (Map<String, Object> item : itens) {
        BigDecimal saldo = new BigDecimal(item.get("saldo").toString());
        aReceber = aReceber.add(saldo);
        if ("ATRASADO".equals(item.get("status"))) {
          emAtraso = emAtraso.add(saldo);
        }
      }
    }

    assertThat(paginas).isGreaterThan(1);
    assertThat(totalItens).isEqualTo(48);
    esperarResumo(
        aReceber.setScale(2).toPlainString(), emAtraso.setScale(2).toPlainString(), totalItens);
  }

  @Test
  void shouldReturn401WithoutTotalsWhenTokenIsMissing() throws Exception {
    parcela("100.00", FUTURO);

    esperarNaoAutorizado(mockMvc.perform(get(RESUMO)));
  }

  @Test
  void shouldReturnZerosWhenThereIsNoInstallment() throws Exception {
    esperarResumo("0.00", "0.00", 0);
  }

  @Test
  void shouldNotCountAsOverdueWhenInstallmentIsDueToday() throws Exception {
    parcela("150.00", HOJE);

    esperarResumo("150.00", "0.00", 1);
  }

  @Test
  void shouldNotOffsetOtherInstallmentWhenOneIsOverpaid() throws Exception {
    pagar(parcela("100.00", ONTEM), "120.00");
    parcela("50.00", FUTURO);

    esperarResumo("50.00", "0.00", 1);
  }

  @ParameterizedTest
  @ValueSource(strings = {"adulterado", "outra-chave", "expirado"})
  void shouldReturn401WithoutTotalsWhenTokenIsInvalid(String caso) throws Exception {
    parcela("100.00", FUTURO);
    String valido = token(jwtEncoder, 1);
    int assinatura = valido.lastIndexOf('.') + 1;
    String invalido =
        switch (caso) {
          case "adulterado" ->
              valido.substring(0, assinatura)
                  + (valido.charAt(assinatura) == 'A' ? 'B' : 'A')
                  + valido.substring(assinatura + 1);
          case "outra-chave" -> token(encoderComOutraChave(), 1);
          default -> token(jwtEncoder, -1);
        };

    esperarNaoAutorizado(comToken(invalido));
  }

  @ParameterizedTest
  @ValueSource(strings = {"ADMIN", "FUNCIONARIO"})
  void shouldReturn200WhenUserHasAnyProfile(String perfil) throws Exception {
    jdbcTemplate.update("UPDATE usuarios SET perfil = ? WHERE id = 3", perfil);

    comToken(token(jwtEncoder, 1, perfil))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.quantidadeEmAberto").value(0));
  }

  /** A tabela renomeada faz a consulta real falhar no MySQL. */
  @Test
  void shouldReturn500WithoutTotalsOrSqlWhenQueryFails() throws Exception {
    parcela("100.00", FUTURO);
    jdbcTemplate.execute("RENAME TABLE pagamentos TO pagamentos_fora");
    try {
      String corpo =
          corpo(
              mockMvc
                  .perform(get(RESUMO).with(usuario()))
                  .andExpect(status().isInternalServerError())
                  .andExpect(jsonPath("$.mensagem").value("Erro interno inesperado"))
                  .andExpect(jsonPath("$.totalAReceber").doesNotExist())
                  .andExpect(jsonPath("$.totalEmAtraso").doesNotExist())
                  .andExpect(jsonPath("$.quantidadeEmAberto").doesNotExist()));

      assertThat(corpo).doesNotContainIgnoringCase("select").doesNotContain("pagamentos", "at br.");
    } finally {
      jdbcTemplate.execute("RENAME TABLE pagamentos_fora TO pagamentos");
    }
  }

  @Test
  void shouldDocumentRouteWhenApiDocsIsRequested() throws Exception {
    mockMvc
        .perform(get("/v3/api-docs"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.paths['/api/v1/parcelas/resumo'].get.responses['200']").exists())
        .andExpect(jsonPath("$.paths['/api/v1/parcelas/resumo'].get.responses['401']").exists())
        .andExpect(jsonPath("$.paths['/api/v1/parcelas/resumo'].get.security").exists());
  }

  /** Compara o texto do JSON para exigir as 2 casas. */
  private void esperarResumo(String aReceber, String emAtraso, int quantidade) throws Exception {
    String corpo = corpo(mockMvc.perform(get(RESUMO).with(usuario())).andExpect(status().isOk()));

    assertThat(corpo)
        .isEqualTo(
            "{\"totalAReceber\":%s,\"totalEmAtraso\":%s,\"quantidadeEmAberto\":%d}",
            aReceber, emAtraso, quantidade);
  }

  private static void esperarNaoAutorizado(ResultActions resposta) throws Exception {
    resposta
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.totalAReceber").doesNotExist())
        .andExpect(jsonPath("$.totalEmAtraso").doesNotExist())
        .andExpect(jsonPath("$.quantidadeEmAberto").doesNotExist());
  }

  private static String corpo(ResultActions resposta) throws Exception {
    return resposta.andReturn().getResponse().getContentAsString();
  }

  private ResultActions comToken(String token) throws Exception {
    return mockMvc.perform(get(RESUMO).header("Authorization", "Bearer " + token));
  }

  private static JwtEncoder encoderComOutraChave() {
    byte[] outra = "outra-chave-qualquer-0123456789-0123456789".getBytes(StandardCharsets.UTF_8);
    return new NimbusJwtEncoder(new ImmutableSecret<>(new SecretKeySpec(outra, "HmacSHA256")));
  }

  /** Token do usuario 3, criado pelo suporte. */
  private static String token(JwtEncoder encoder, long horasDeValidade) {
    return token(encoder, horasDeValidade, "FUNCIONARIO");
  }

  private static String token(JwtEncoder encoder, long horasDeValidade, String perfil) {
    Instant agora = Instant.now();
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .subject("3")
            .claim("perfil", perfil)
            .issuedAt(agora.minus(2, ChronoUnit.HOURS))
            .expiresAt(agora.plus(horasDeValidade, ChronoUnit.HOURS))
            .build();
    return encoder
        .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
        .getTokenValue();
  }

  /** O numero sequencial respeita o indice unico (ordem, numero) da V16. */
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
