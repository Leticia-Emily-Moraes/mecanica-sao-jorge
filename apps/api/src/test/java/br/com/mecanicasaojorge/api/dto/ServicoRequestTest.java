package br.com.mecanicasaojorge.api.dto;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.math.BigDecimal;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** Limites de validacao do ServicoRequest (F11, US-CAT-07). */
class ServicoRequestTest {

  private static ValidatorFactory fabrica;
  private static Validator validador;

  @BeforeAll
  static void abrir() {
    fabrica = Validation.buildDefaultValidatorFactory();
    validador = fabrica.getValidator();
  }

  @AfterAll
  static void fechar() {
    fabrica.close();
  }

  private static Set<String> camposInvalidos(ServicoRequest request) {
    return validador.validate(request).stream()
        .map(ConstraintViolation::getPropertyPath)
        .map(Object::toString)
        .collect(Collectors.toSet());
  }

  private static ServicoRequest comNome(String nome) {
    return new ServicoRequest(nome, new BigDecimal("60.00"), new BigDecimal("1.50"));
  }

  private static ServicoRequest comValor(String valor) {
    return new ServicoRequest(
        "Freio", valor == null ? null : new BigDecimal(valor), new BigDecimal("1.50"));
  }

  private static ServicoRequest comTempo(String tempo) {
    return new ServicoRequest(
        "Freio", new BigDecimal("60.00"), tempo == null ? null : new BigDecimal(tempo));
  }

  @Test
  void shouldBeValidWhenAllFieldsAreWithinLimits() {
    assertThat(validador.validate(comNome("Troca de óleo"))).isEmpty();
  }

  @Test
  void shouldTrimNameBeforeValidation() {
    assertThat(comNome("  Freio  ").nome()).isEqualTo("Freio");
    assertThat(comNome(" Freio ").nome()).isEqualTo("Freio");
  }

  @ParameterizedTest
  @ValueSource(strings = {"", "   ", " "})
  void shouldRejectNameWhenEmptyOrOnlySpaces(String nome) {
    assertThat(camposInvalidos(comNome(nome))).containsExactly("nome");
  }

  @Test
  void shouldRejectNameWhenAbsent() {
    assertThat(camposInvalidos(comNome(null))).containsExactly("nome");
  }

  @Test
  void shouldAcceptNameWith100CharactersAndRejectWith101AfterTrim() {
    assertThat(validador.validate(comNome(" " + "a".repeat(100) + " "))).isEmpty();
    assertThat(camposInvalidos(comNome("a".repeat(101)))).containsExactly("nome");
  }

  @ParameterizedTest
  @ValueSource(strings = {"0", "0.00", "-1", "10.001", "100000000.00"})
  void shouldRejectValueWhenZeroNegativeTooPreciseOrAboveLimit(String valor) {
    assertThat(camposInvalidos(comValor(valor))).containsExactly("valorPadraoMaoObra");
  }

  @ParameterizedTest
  @ValueSource(strings = {"0.01", "60", "60.5", "99999999.99"})
  void shouldAcceptValueWhenWithinLimits(String valor) {
    assertThat(validador.validate(comValor(valor))).isEmpty();
  }

  @Test
  void shouldRejectValueWhenAbsent() {
    assertThat(camposInvalidos(comValor(null))).containsExactly("valorPadraoMaoObra");
  }

  @ParameterizedTest
  @ValueSource(strings = {"0", "-0.5", "1.505", "1000.00", "999.991"})
  void shouldRejectTimeWhenZeroNegativeTooPreciseOrAboveLimit(String tempo) {
    assertThat(camposInvalidos(comTempo(tempo))).containsExactly("tempoEstimadoHoras");
  }

  @ParameterizedTest
  @ValueSource(strings = {"0.01", "1.5", "999.99"})
  void shouldAcceptTimeWhenWithinLimits(String tempo) {
    assertThat(validador.validate(comTempo(tempo))).isEmpty();
  }

  @Test
  void shouldRejectTimeWhenAbsent() {
    assertThat(camposInvalidos(comTempo(null))).containsExactly("tempoEstimadoHoras");
  }

  @Test
  void shouldUseI18nKeyAsMessageAndNeverEchoValue() {
    Set<ConstraintViolation<ServicoRequest>> erros = validador.validate(comValor("-1"));

    assertThat(erros)
        .extracting(ConstraintViolation::getMessage)
        .allMatch(m -> m.equals("servico.form.valorPadraoMaoObra.invalido"));
  }
}
