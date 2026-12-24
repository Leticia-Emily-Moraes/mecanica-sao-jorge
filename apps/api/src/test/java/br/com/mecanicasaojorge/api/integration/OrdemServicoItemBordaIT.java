package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** Bordas da F19 (QA): token real, limites de entrada e de valor, e contrato de erro. */
class OrdemServicoItemBordaIT extends OrdemServicoItemSuporte {

  @Autowired private JwtEncoder jwtEncoder;

  @ParameterizedTest
  @ValueSource(strings = {"valido-de-usuario-inativo", "expirado", "outra-chave", "lixo"})
  void shouldReturn401AndChangeNothingWhenRealTokenIsRefused(String caso) throws Exception {
    long peca = peca("25.00", 10, true);
    long servico = servico("80.00", true);
    incluirServico(os, servico, 1).andExpect(status().isCreated());
    incluirPeca(os, peca, 1).andExpect(status().isCreated());
    long itemServico = ultimoId("ordens_servico_servicos");
    long itemPeca = ultimoId("ordens_servico_pecas");
    String token =
        switch (caso) {
          case "expirado" -> token(jwtEncoder, -1);
          case "outra-chave" -> token(outroEncoder(), 1);
          case "lixo" -> "lixo.que.nao.e.jwt";
          default -> {
            jdbcTemplate.update("UPDATE usuarios SET ativo = FALSE WHERE id = 3");
            yield token(jwtEncoder, 1);
          }
        };

    for (MockHttpServletRequestBuilder requisicao :
        List.of(
            get(URL + os),
            post(URL + os + "/itens-servico")
                .content("{\"servicoId\":%d,\"quantidade\":1}".formatted(servico)),
            post(URL + os + "/itens-pecas")
                .content("{\"pecaId\":%d,\"quantidade\":1}".formatted(peca)),
            delete(URL + os + "/itens-servico/" + itemServico),
            delete(URL + os + "/itens-pecas/" + itemPeca),
            patch(URL + os + "/desconto").content("{\"desconto\":1}"))) {
      String corpo =
          mockMvc
              .perform(
                  requisicao
                      .header("Authorization", "Bearer " + token)
                      .contentType(MediaType.APPLICATION_JSON))
              .andExpect(status().isUnauthorized())
              .andReturn()
              .getResponse()
              .getContentAsString();
      assertThat(corpo).doesNotContain(NOME_CLIENTE, PLACA);
    }

    assertThat(contar("ordens_servico_servicos")).isOne();
    assertThat(contar("ordens_servico_pecas")).isOne();
    assertThat(contar("movimentacoes_estoque")).isOne();
    assertThat(saldo(peca)).isEqualTo(9);
    assertThat(coluna(os, "desconto")).isEqualByComparingTo("0.00");
  }

  @Test
  void shouldReturn200WhenRealTokenBelongsToActiveUser() throws Exception {
    mockMvc
        .perform(get(URL + os).header("Authorization", "Bearer " + token(jwtEncoder, 1)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(os));
  }

  @Test
  void shouldReturnZeroTotalWhenDiscountEqualsItemsSum() throws Exception {
    incluirServico(os, servico("500.00", true), 1).andExpect(status().isCreated());

    descontar(os, "500.00")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.valorTotal").value(0.00));
  }

  @Test
  void shouldAllowRemovalWhenDiscountEqualsRemainingItems() throws Exception {
    incluirServico(os, servico("300.00", true), 1).andExpect(status().isCreated());
    incluirServico(os, servico("200.00", true), 1).andExpect(status().isCreated());
    long item = ultimoId("ordens_servico_servicos");
    descontar(os, "300").andExpect(status().isOk());

    removerServico(os, item).andExpect(status().isNoContent());

    assertThat(coluna(os, "valor_total")).isEqualByComparingTo("0.00");
  }

  @Test
  void shouldLeaveZeroStockWhenQuantityEqualsBalance() throws Exception {
    long peca = peca("25.00", 3, true);

    incluirPeca(os, peca, 3).andExpect(status().isCreated());

    assertThat(saldo(peca)).isZero();
  }

  @Test
  void shouldReverseStockWhenRemovedPartWasDeactivatedAfterInclusion() throws Exception {
    long peca = peca("25.00", 10, true);
    incluirPeca(os, peca, 4).andExpect(status().isCreated());
    jdbcTemplate.update("UPDATE pecas SET ativo = FALSE WHERE id = ?", peca);

    removerPeca(os, ultimoId("ordens_servico_pecas")).andExpect(status().isNoContent());

    assertThat(saldo(peca)).isEqualTo(10);
  }

  @Test
  void shouldFreezeNewValueOnlyOnNewItemWhenCatalogPriceChanges() throws Exception {
    long servico = servico("100.00", true);
    incluirServico(os, servico, 1).andExpect(status().isCreated());
    jdbcTemplate.update("UPDATE servicos SET valor_padrao_mao_obra = 130 WHERE id = ?", servico);

    incluirServico(os, servico, 1)
        .andExpect(jsonPath("$.itensServico[0].valorCobrado").value(100.00))
        .andExpect(jsonPath("$.itensServico[1].valorCobrado").value(130.00))
        .andExpect(jsonPath("$.valorTotal").value(230.00));
  }

  @ParameterizedTest
  @ValueSource(strings = {"ABERTA", "EM_ANALISE", "AGUARDANDO_PECA", "EM_ANDAMENTO"})
  void shouldAcceptRemovalWhenStatusIsEditable(String situacao) throws Exception {
    long ordem = novaOs(situacao);
    incluirServico(ordem, servico("80.00", true), 1).andExpect(status().isCreated());
    long itemServico = ultimoId("ordens_servico_servicos");
    incluirPeca(ordem, peca("25.00", 10, true), 1).andExpect(status().isCreated());
    long itemPeca = ultimoId("ordens_servico_pecas");

    removerServico(ordem, itemServico).andExpect(status().isNoContent());
    removerPeca(ordem, itemPeca).andExpect(status().isNoContent());
  }

  @ParameterizedTest
  @ValueSource(
      strings = {
        "{}",
        "{\"desconto\":100000000}",
        "{\"desconto\":1e20}",
        "{\"desconto\":1e-999999999}",
        "{\"desconto\":0e999999999}",
        "{\"desconto\":50.001}",
        "{\"desconto\":true}",
        "{\"desconto\":[1]}"
      })
  void shouldReturn400OnDiscountFieldWhenValueIsHostile(String corpo) throws Exception {
    enviar(patch(URL + os + "/desconto"), corpo)
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros[0].campo").value("desconto"));

    assertThat(coluna(os, "desconto")).isEqualByComparingTo("0.00");
  }

  @ParameterizedTest
  @ValueSource(strings = {"2147483648", "99999999999999999999", "2.0", "1e3", "true", "[2]"})
  void shouldReturn400OnQuantityFieldWhenNumberIsOutOfIntegerForm(String quantidade)
      throws Exception {
    long peca = peca("25.00", 10, true);

    enviar(
            post(URL + os + "/itens-pecas"),
            "{\"pecaId\":%d,\"quantidade\":%s}".formatted(peca, quantidade))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("quantidade"));

    assertThat(saldo(peca)).isEqualTo(10);
    assertThat(contar("ordens_servico_pecas")).isZero();
  }

  @Test
  void shouldReturn422WhenQuantityIsTheLargestInteger() throws Exception {
    long peca = peca("25.00", 10, true);

    incluirPeca(os, peca, Integer.MAX_VALUE).andExpect(status().isUnprocessableContent());
    incluirServico(os, servico("80.00", true), Integer.MAX_VALUE)
        .andExpect(status().isUnprocessableContent());

    assertThat(saldo(peca)).isEqualTo(10);
    assertThat(contar("ordens_servico_pecas")).isZero();
    assertThat(contar("ordens_servico_servicos")).isZero();
  }

  @Test
  void shouldFollowErrorShapeWhenStatusIs400To422() throws Exception {
    long fechada = novaOs("FINALIZADA");
    List<ResultActions> respostas =
        List.of(
            descontar(os, "-1"),
            descontar(999_999, "0"),
            descontar(fechada, "0"),
            descontar(os, "1"));

    for (ResultActions resposta : respostas) {
      String corpo = resposta.andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
      assertThat(JsonPath.<Map<String, Object>>read(corpo, "$").keySet())
          .containsExactlyInAnyOrder(
              "timestamp", "status", "erro", "codigo", "mensagem", "path", "erros");
      assertThat(JsonPath.<String>read(corpo, "$.mensagem")).isNotBlank();
    }
    assertThat(respostas.stream().map(r -> r.andReturn().getResponse().getStatus()))
        .containsExactly(400, 404, 409, 422);
  }

  private static JwtEncoder outroEncoder() {
    byte[] outra = "outra-chave-qualquer-0123456789-0123456789".getBytes(StandardCharsets.UTF_8);
    return new NimbusJwtEncoder(new ImmutableSecret<>(new SecretKeySpec(outra, "HmacSHA256")));
  }

  private static String token(JwtEncoder encoder, long horasDeValidade) {
    Instant agora = Instant.now();
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .subject("3")
            .issuedAt(agora.minus(2, ChronoUnit.HOURS))
            .expiresAt(agora.plus(horasDeValidade, ChronoUnit.HOURS))
            .build();
    return encoder
        .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
        .getTokenValue();
  }
}
