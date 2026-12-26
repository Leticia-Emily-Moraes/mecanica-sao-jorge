package br.com.mecanicasaojorge.api.dto;

import static org.assertj.core.api.Assertions.assertThat;

import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.json.JsonMapper;

class LancamentoManualRequestTest {

  private static final JsonMapper MAPPER = JsonMapper.builder().build();

  private static ValidatorFactory fabrica;
  private static Validator validator;

  @BeforeAll
  static void criarValidator() {
    fabrica = Validation.buildDefaultValidatorFactory();
    validator = fabrica.getValidator();
  }

  @AfterAll
  static void fecharValidator() {
    fabrica.close();
  }

  /** Corpo valido com um campo trocado pelo JSON informado; {@code null} remove o campo. */
  private static LancamentoManualRequest ler(String campo, String json) {
    Map<String, String> campos = new LinkedHashMap<>();
    campos.put("tipo", "\"SAIDA\"");
    campos.put("valor", "1500.00");
    campos.put("descricao", "\"Aluguel de novembro\"");
    campos.put("data", "\"2026-11-05\"");
    if (json == null) {
      campos.remove(campo);
    } else {
      campos.put(campo, json);
    }
    String corpo =
        campos.entrySet().stream()
            .map(e -> "\"" + e.getKey() + "\":" + e.getValue())
            .collect(Collectors.joining(",", "{", "}"));
    return MAPPER.readValue(corpo, LancamentoManualRequest.class);
  }

  private static void assertRecusado(String campo, String json) {
    assertThat(validator.validate(ler(campo, json)))
        .isNotEmpty()
        .allSatisfy(v -> assertThat(v.getPropertyPath().toString()).isEqualTo(campo));
  }

  @Test
  void shouldAcceptWhenBodyIsValid() {
    LancamentoManualRequest request = ler("tipo", "\"ENTRADA\"");

    assertThat(validator.validate(request)).isEmpty();
    assertThat(request.tipo()).isEqualTo(TipoLancamento.ENTRADA);
    assertThat(request.valor()).isEqualByComparingTo("1500.00");
    assertThat(request.data()).isEqualTo(LocalDate.of(2026, 11, 5));
  }

  @ParameterizedTest
  @ValueSource(strings = {"tipo", "valor", "descricao", "data"})
  void shouldRejectFieldWhenMissing(String campo) {
    assertRecusado(campo, null);
  }

  @ParameterizedTest
  @ValueSource(strings = {"\"TRANSFERENCIA\"", "\"entrada\"", "1", "[\"SAIDA\"]"})
  void shouldRejectTypeWhenNotExactName(String json) {
    assertRecusado("tipo", json);
  }

  @ParameterizedTest
  @ValueSource(strings = {"0", "-1", "10.005", "100000000.00", "\"abc\"", "\"10.00\""})
  void shouldRejectAmountWhenInvalid(String json) {
    assertRecusado("valor", json);
  }

  @ParameterizedTest
  @ValueSource(
      strings = {
        "\"05/11/2026\"",
        "\"2026-02-30\"",
        "\"2026-11-05T10:00:00\"",
        "\"0999-01-01\"",
        "\"\"",
        "20261105",
        "{\"a\":1}"
      })
  void shouldRejectDateWhenNotExistingIsoDay(String json) {
    assertRecusado("data", json);
  }

  @ParameterizedTest
  @ValueSource(strings = {"\"\"", "\"   \"", "\"\\u00a0\\u2003\"", "123"})
  void shouldRejectDescriptionWhenBlankOrNotText(String json) {
    assertRecusado("descricao", json);
  }

  @ParameterizedTest
  @CsvSource({"255, true", "256, false"})
  void shouldLimitDescriptionLengthWhenTrimmed(int tamanho, boolean aceito) {
    LancamentoManualRequest request = ler("descricao", "\"  " + "a".repeat(tamanho) + "  \"");

    assertThat(validator.validate(request).isEmpty()).isEqualTo(aceito);
  }

  @ParameterizedTest
  @ValueSource(strings = {"<script>alert(1)</script>", "'; DROP TABLE financeiro;--"})
  void shouldKeepTextLiteralWhenHostile(String texto) {
    LancamentoManualRequest request = ler("descricao", "\"" + texto + "\"");

    assertThat(validator.validate(request)).isEmpty();
    assertThat(request.descricao()).isEqualTo(texto);
  }

  @Test
  void shouldIgnoreLinksWhenSentInBody() {
    LancamentoManualRequest request = ler("os_id", "7,\"pagamentoId\":9");

    assertThat(validator.validate(request)).isEmpty();
  }

  @Test
  void shouldHideContentWhenPrinted() {
    assertThat(ler("tipo", "\"SAIDA\"")).hasToString("LancamentoManualRequest");
  }
}
