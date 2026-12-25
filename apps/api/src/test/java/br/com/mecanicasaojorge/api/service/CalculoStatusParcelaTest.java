package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;

import br.com.mecanicasaojorge.api.entity.StatusParcela;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class CalculoStatusParcelaTest {

  private static final LocalDate HOJE = LocalDate.of(2026, 11, 12);

  @ParameterizedTest
  @CsvSource({
    "300.00, 0.00,   2026-11-13, PENDENTE",
    "300.00, 0.00,   2026-11-12, PENDENTE",
    "300.00, 0.00,   2026-11-11, ATRASADO",
    "300.00, 0.01,   2026-11-12, PARCIAL",
    "300.00, 299.99, 2026-11-13, PARCIAL",
    "300.00, 100.00, 2026-11-11, ATRASADO",
    "300.00, 300.00, 2026-11-13, PAGO",
    "300.00, 300,    2026-11-11, PAGO",
    "300.00, 310.00, 2026-11-11, PAGO",
    "0.00,   0.00,   2026-11-11, PAGO"
  })
  void shouldFollowPrecedenceWhenFactsOverlap(
      BigDecimal previsto, BigDecimal pago, LocalDate vencimento, StatusParcela esperado) {
    assertThat(CalculoStatusParcela.calcular(previsto, pago, vencimento, HOJE)).isEqualTo(esperado);
  }

  @ParameterizedTest
  @CsvSource({"300.00, 0.00, 300.00", "300.00, 100.00, 200.00", "300.00, 310.00, 0"})
  void shouldNeverReturnNegativeBalanceWhenPaymentsAreSubtracted(
      BigDecimal previsto, BigDecimal pago, BigDecimal esperado) {
    assertThat(CalculoStatusParcela.saldo(previsto, pago)).isEqualByComparingTo(esperado);
  }

  @ParameterizedTest
  @CsvSource({"PENDENTE, 0", "PARCIAL, 1", "ATRASADO, 2;3", "PAGO, 4;5;6;7"})
  void shouldReturnFactCodesWhenStatusIsRequested(StatusParcela status, String codigos) {
    assertThat(CalculoStatusParcela.codigosDe(List.of(status)).stream().map(String::valueOf))
        .containsExactly(codigos.split(";"));
  }

  @Test
  void shouldCoverEveryCodeOnceWhenAllStatusesAreRequested() {
    assertThat(CalculoStatusParcela.codigosDe(List.of(StatusParcela.values())))
        .containsExactly(0, 1, 2, 3, 4, 5, 6, 7);
  }
}
