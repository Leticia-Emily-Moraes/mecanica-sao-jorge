package br.com.mecanicasaojorge.api.dto;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class DataGravavelValidatorTest {

  private final DataGravavelValidator validator = new DataGravavelValidator();

  @Test
  void shouldAcceptDateWhenItIsUpToTheColumnLimitOrAbsent() {
    assertThat(validator.isValid(LocalDate.of(9999, 12, 31), null)).isTrue();
    assertThat(validator.isValid(null, null)).isTrue();
  }

  @Test
  void shouldRejectDateWhenItIsAboveTheColumnLimit() {
    assertThat(validator.isValid(LocalDate.of(10_000, 1, 1), null)).isFalse();
    assertThat(validator.isValid(LocalDate.MAX, null)).isFalse();
  }
}
