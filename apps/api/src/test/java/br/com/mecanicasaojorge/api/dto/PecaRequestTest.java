package br.com.mecanicasaojorge.api.dto;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.math.BigDecimal;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class PecaRequestTest {

  private static final Validator VALIDATOR =
      Validation.buildDefaultValidatorFactory().getValidator();

  @Test
  void shouldAcceptValidRequestWithZerosAndSalePriceBelowCost() {
    assertThat(campos(new PecaRequest("Filtro", "FO-1", dec("50.00"), dec("10.00"), 0, 0)))
        .isEmpty();
  }

  @Test
  void shouldTrimNameAndCodeBeforeValidating() {
    PecaRequest request = new PecaRequest("  Filtro  ", "  abc01  ", dec("1"), dec("1"), 0, 0);

    assertThat(request.nome()).isEqualTo("Filtro");
    assertThat(request.codigo()).isEqualTo("abc01");
  }

  @Test
  void shouldFlagNameAndCodeWhenBlankOrNull() {
    assertThat(campos(new PecaRequest("   ", "   ", dec("1"), dec("1"), 0, 0)))
        .containsExactlyInAnyOrder("nome", "codigo");
    assertThat(campos(new PecaRequest(null, null, dec("1"), dec("1"), 0, 0)))
        .containsExactlyInAnyOrder("nome", "codigo");
  }

  @ParameterizedTest
  @CsvSource({"0", "-1", "-0.01", "10.001", "100000000.00"})
  void shouldFlagCostAndSalePriceWhenZeroNegativeTooPreciseOrTooBig(String valor) {
    assertThat(campos(new PecaRequest("N", "C", dec(valor), dec("1"), 0, 0)))
        .containsExactly("custo");
    assertThat(campos(new PecaRequest("N", "C", dec("1"), dec(valor), 0, 0)))
        .containsExactly("precoVenda");
  }

  @Test
  void shouldFlagMissingMoneyAndMissingQuantities() {
    assertThat(campos(new PecaRequest("N", "C", null, null, null, null)))
        .containsExactlyInAnyOrder("custo", "precoVenda", "quantidadeInicial", "estoqueMinimo");
  }

  @Test
  void shouldFlagNegativeQuantities() {
    assertThat(campos(new PecaRequest("N", "C", dec("1"), dec("1"), -1, -1)))
        .containsExactlyInAnyOrder("quantidadeInicial", "estoqueMinimo");
  }

  @Test
  void shouldEnforceNameLimit120AndCodeLimit50AfterTrim() {
    assertThat(
            campos(
                new PecaRequest(
                    " " + "a".repeat(120) + " ", "c".repeat(50), dec("1"), dec("1"), 0, 0)))
        .isEmpty();
    assertThat(campos(new PecaRequest("a".repeat(121), "c".repeat(51), dec("1"), dec("1"), 0, 0)))
        .containsExactlyInAnyOrder("nome", "codigo");
  }

  @Test
  void shouldNotPrintContentInToString() {
    assertThat(new PecaRequest("Segredo", "COD", dec("1"), dec("1"), 0, 0).toString())
        .isEqualTo("PecaRequest");
  }

  private static Set<String> campos(PecaRequest request) {
    return VALIDATOR.validate(request).stream()
        .map(ConstraintViolation::getPropertyPath)
        .map(Object::toString)
        .collect(Collectors.toSet());
  }

  private static BigDecimal dec(String valor) {
    return new BigDecimal(valor);
  }
}
