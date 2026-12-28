package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.persistence.EntityManagerFactory;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.web.servlet.RequestBuilder;

/** Detalhe de lancamento (F23) pela borda HTTP, contra MySQL real. Dados ficticios. */
@ExtendWith(OutputCaptureExtension.class)
class FinanceiroDetalheIT extends OrdemServicoItemSuporte {

  private static final String ROTA = "/api/v1/financeiro/";
  private static final String DESCRICAO = "Aluguel do Fulano Ficticio";

  @Autowired JwtEncoder jwtEncoder;
  @Autowired EntityManagerFactory entityManagerFactory;

  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM financeiro");
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldReturnOriginWhenEntryWasGeneratedByPayment() throws Exception {
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, 1, 1, 100.00, '2099-12-31')",
        os);
    enviar(
            post("/api/v1/parcelas/" + ultimoId("parcelas") + "/pagamentos"),
            "{\"valor\":60.00,\"formaPagamento\":\"PIX\",\"data\":\"2026-11-05\"}")
        .andExpect(status().isCreated());
    long lancamento = ultimoId("financeiro");
    Statistics consultas = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
    consultas.setStatisticsEnabled(true);
    consultas.clear();

    mockMvc
        .perform(get(ROTA + lancamento).with(usuario()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(lancamento))
        .andExpect(jsonPath("$.tipo").value("ENTRADA"))
        .andExpect(jsonPath("$.valor").value(60.00))
        .andExpect(jsonPath("$.data").value("2026-11-05"))
        .andExpect(jsonPath("$.descricao").isEmpty())
        .andExpect(jsonPath("$.origem.pagamentoId").value(ultimoId("pagamentos")))
        .andExpect(jsonPath("$.origem.ordemServicoId").value(os))
        .andExpect(jsonPath("$.origem.parcela.numero").value(1))
        .andExpect(jsonPath("$.origem.parcela.total").value(1));

    assertThat(consultas.getPrepareStatementCount()).isEqualTo(1);
    consultas.setStatisticsEnabled(false);
  }

  @Test
  void shouldReturnNullOriginWhenEntryIsManual() throws Exception {
    String corpo = corpoDe(get(ROTA + manual()).with(usuario()), 200);

    assertThat(corpo)
        .contains("\"tipo\":\"SAIDA\"", "\"valor\":1500.50", "\"origem\":null")
        .contains("\"descricao\":\"" + DESCRICAO + "\"", "\"data\":\"2026-11-05\"");
  }

  @Test
  void shouldReturn404WhenEntryDoesNotExist() throws Exception {
    mockMvc
        .perform(get(ROTA + 999999).with(usuario()))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("LANCAMENTO_NAO_ENCONTRADO"))
        .andExpect(jsonPath("$.mensagem").value("Lançamento não encontrado"));
  }

  @ParameterizedTest
  @ValueSource(strings = {"abc", "0", "-1", "99999999999999999999"})
  void shouldReturn400WithoutStackTraceWhenIdIsInvalid(String id) throws Exception {
    String corpo = corpoDe(get(ROTA + id).with(usuario()), 400);

    assertThat(corpo)
        .contains("\"codigo\":\"PARAMETRO_INVALIDO\"")
        .doesNotContain("Exception", "br.com", "trace");
  }

  @Test
  void shouldReturn401WithoutEntryDataWhenTokenIsMissing() throws Exception {
    String corpo = corpoDe(get(ROTA + manual()), 401);

    assertThat(corpo).doesNotContain(DESCRICAO, "1500", "SAIDA");
  }

  @Test
  void shouldReturn401WithoutEntryDataWhenTokenIsExpired() throws Exception {
    Instant agora = Instant.now();
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .subject("3")
            .issuedAt(agora.minus(2, ChronoUnit.HOURS))
            .expiresAt(agora.minus(1, ChronoUnit.HOURS))
            .build();
    String token =
        jwtEncoder
            .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
            .getTokenValue();

    String corpo = corpoDe(get(ROTA + manual()).header("Authorization", "Bearer " + token), 401);

    assertThat(corpo).doesNotContain(DESCRICAO, "1500", "SAIDA");
  }

  @Test
  void shouldReturn405AndKeepEntryWhenWriteMethodIsUsed() throws Exception {
    long lancamento = manual();

    for (var requisicao :
        List.of(put(ROTA + lancamento), patch(ROTA + lancamento), delete(ROTA + lancamento))) {
      enviar(requisicao, "{\"valor\":1}")
          .andExpect(status().isMethodNotAllowed())
          .andExpect(header().string("Allow", "GET"));
    }

    assertThat(contar("financeiro")).isEqualTo(1);
  }

  @Test
  void shouldLogOnlyIdAndStatusWhenEntryIsRead(CapturedOutput saida) throws Exception {
    long lancamento = manual();

    corpoDe(get(ROTA + lancamento).with(usuario()), 200);
    corpoDe(get(ROTA + 999999).with(usuario()), 404);

    assertThat(saida.getAll())
        .contains("financeiro.detalhar lancamentoId=" + lancamento + " status=200")
        .contains("financeiro.detalhar lancamentoId=999999 status=404")
        .doesNotContain(DESCRICAO, "1500.5", "1500,5");
  }

  private String corpoDe(RequestBuilder requisicao, int esperado) throws Exception {
    var resposta = mockMvc.perform(requisicao).andReturn().getResponse();
    assertThat(resposta.getStatus()).isEqualTo(esperado);
    return resposta.getContentAsString(StandardCharsets.UTF_8);
  }

  private long manual() {
    jdbcTemplate.update(
        "INSERT INTO financeiro (tipo, valor, data_movimento, descricao) "
            + "VALUES ('SAIDA', 1500.50, '2026-11-05', ?)",
        DESCRICAO);
    return ultimoId("financeiro");
  }
}
