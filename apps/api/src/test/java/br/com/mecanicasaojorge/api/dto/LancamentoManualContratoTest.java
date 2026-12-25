package br.com.mecanicasaojorge.api.dto;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import br.com.mecanicasaojorge.api.exception.GlobalExceptionHandler;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * Contrato de erro do {@link LancamentoManualRequest} com o handler global. Usa uma rota de sonda
 * porque o {@code POST /api/v1/financeiro} ainda nao existe: nao prova o endpoint, a gravacao nem a
 * autenticacao.
 */
class LancamentoManualContratoTest {

  private final MockMvc mockMvc =
      MockMvcBuilders.standaloneSetup(new Sonda())
          .setControllerAdvice(new GlobalExceptionHandler())
          .build();

  @RestController
  static class Sonda {
    @PostMapping("/sonda")
    ResponseEntity<LancamentoManualRequest> receber(
        @Valid @RequestBody LancamentoManualRequest request) {
      return ResponseEntity.ok(request);
    }
  }

  private static String corpo(String tipo, String valor, String descricao, String data) {
    return "{\"tipo\":%s,\"valor\":%s,\"descricao\":%s,\"data\":%s}"
        .formatted(tipo, valor, descricao, data);
  }

  private MockHttpServletResponse enviar(String json) throws Exception {
    return mockMvc
        .perform(
            post("/sonda")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.getBytes(StandardCharsets.UTF_8)))
        .andReturn()
        .getResponse();
  }

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "tipo      | null            | 10.00  | \"SEGREDO\" | \"2026-11-05\"",
        "tipo      | \"entrada\"     | 10.00  | \"SEGREDO\" | \"2026-11-05\"",
        "valor     | \"SAIDA\"       | 10.005 | \"SEGREDO\" | \"2026-11-05\"",
        "valor     | \"SAIDA\"       | \"abc\" | \"SEGREDO\" | \"2026-11-05\"",
        "descricao | \"SAIDA\"       | 10.00  | \"   \"     | \"2026-11-05\"",
        "data      | \"SAIDA\"       | 10.00  | \"SEGREDO\" | \"2026-02-30\""
      })
  void shouldIdentifyFieldWithoutEchoingContentWhenBodyIsInvalid(
      String campo, String tipo, String valor, String descricao, String data) throws Exception {
    MockHttpServletResponse resposta = enviar(corpo(tipo, valor, descricao, data));

    assertThat(resposta.getStatus()).isEqualTo(400);
    assertThat(resposta.getContentAsString())
        .contains("\"campo\":\"" + campo + "\"")
        .doesNotContain("SEGREDO", "10.005");
  }

  @ParameterizedTest
  @ValueSource(strings = {"NaN", "Infinity", "01", "1,50"})
  void shouldAnswerBadRequestWhenNumberIsNotJson(String valor) throws Exception {
    MockHttpServletResponse resposta =
        enviar(corpo("\"SAIDA\"", valor, "\"x\"", "\"2026-11-05\""));

    assertThat(resposta.getStatus()).isEqualTo(400);
  }

  @ParameterizedTest
  @ValueSource(strings = {"1e1000000000", "1e-1000000000", "99999999999999999999.99"})
  void shouldRejectAmountWhenMagnitudeIsAbsurd(String valor) throws Exception {
    MockHttpServletResponse resposta =
        enviar(corpo("\"SAIDA\"", valor, "\"x\"", "\"2026-11-05\""));

    assertThat(resposta.getStatus()).isEqualTo(400);
  }

  @ParameterizedTest
  @ValueSource(strings = {"0.01", "99999999.99", "1500", "1e2"})
  void shouldAcceptAmountWhenAtBoundaryOrAlternativeNotation(String valor) throws Exception {
    MockHttpServletResponse resposta =
        enviar(corpo("\"SAIDA\"", valor, "\"x\"", "\"2026-11-05\""));

    assertThat(resposta.getStatus()).isEqualTo(200);
  }

  @Disabled("Defeito A3 aberto (docs/qa/F32-qa.md): hoje responde 200")
  @ParameterizedTest
  @ValueSource(strings = {"\"\\u200b\"", "\"\\u0000\"", "\"\\ud800\""})
  void shouldRejectDescriptionWhenInvisibleOrNotStorable(String descricao) throws Exception {
    MockHttpServletResponse resposta =
        enviar(corpo("\"SAIDA\"", "1.00", descricao, "\"2026-11-05\""));

    assertThat(resposta.getStatus()).isEqualTo(400);
  }

  @Disabled("Defeito A4 aberto (docs/qa/F32-qa.md): hoje responde 400")
  @ParameterizedTest
  @ValueSource(ints = {128, 255})
  void shouldAcceptDescriptionWhenEmojiCountFitsColumn(int caracteres) throws Exception {
    String descricao = "\"" + "\uD83D\uDD27".repeat(caracteres) + "\"";

    MockHttpServletResponse resposta =
        enviar(corpo("\"SAIDA\"", "1.00", descricao, "\"2026-11-05\""));

    assertThat(resposta.getStatus()).isEqualTo(200);
  }
}
