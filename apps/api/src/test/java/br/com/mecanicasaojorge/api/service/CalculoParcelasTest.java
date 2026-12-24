package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

/** Bordas do calculo puro de parcelas (F21): soma exata, mes curto, bissexto e virada de ano. */
class CalculoParcelasTest {

  @ParameterizedTest
  @ValueSource(ints = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12})
  void shouldAddUpToTheExactTotalWhenSplitting(int parcelas) {
    for (long centavos = 1; centavos <= 20_000; centavos++) {
      assertSomaExata(BigDecimal.valueOf(centavos, 2), parcelas);
    }
    assertSomaExata(new BigDecimal("99999999.99"), parcelas);
  }

  @Test
  void shouldCreateSingleInstallmentWithFullTotalWhenPaidAtOnce() {
    assertThat(CalculoParcelas.dividir(new BigDecimal("250.00"), 1))
        .containsExactly(new BigDecimal("250.00"));
    assertThat(CalculoParcelas.vencimentosMensais(LocalDate.parse("2026-11-05"), 20, 1))
        .containsExactlyElementsOf(datas("2026-11-20"));
  }

  @ParameterizedTest
  @CsvSource({
    "2027-01-29, 29, 2027-01-29 2027-02-28 2027-03-29",
    "2027-01-30, 30, 2027-01-30 2027-02-28 2027-03-30",
    "2028-01-10, 29, 2028-01-29 2028-02-29 2028-03-29",
    "2028-01-10, 31, 2028-01-31 2028-02-29 2028-03-31",
    "2027-02-28, 30, 2027-02-28 2027-03-30 2027-04-30",
    "2027-04-30, 31, 2027-04-30 2027-05-31 2027-06-30",
    "2027-02-28, 27, 2027-03-27 2027-04-27 2027-05-27",
    "2026-12-24, 10, 2027-01-10 2027-02-10 2027-03-10",
    "2026-12-31, 31, 2026-12-31 2027-01-31 2027-02-28",
    "2026-12-31, 1,  2027-01-01 2027-02-01 2027-03-01"
  })
  void shouldClampEachMonthFromTheBaseWhenMonthly(LocalDate hoje, int dia, String esperados) {
    assertThat(CalculoParcelas.vencimentosMensais(hoje, dia, 3))
        .containsExactlyElementsOf(datas(esperados));
  }

  @Test
  void shouldKeepTheRequestedDayWhenTwelveMonthsCrossTheYear() {
    assertThat(CalculoParcelas.vencimentosMensais(LocalDate.parse("2026-11-05"), 31, 12))
        .containsExactlyElementsOf(
            datas(
                "2026-11-30 2026-12-31 2027-01-31 2027-02-28 2027-03-31 2027-04-30 "
                    + "2027-05-31 2027-06-30 2027-07-31 2027-08-31 2027-09-30 2027-10-31"));
  }

  @ParameterizedTest
  @CsvSource({
    "2026-12-24, 2026-12-31 2027-01-07 2027-01-14",
    "2027-02-22, 2027-03-01 2027-03-08 2027-03-15",
    "2028-02-22, 2028-02-29 2028-03-07 2028-03-14"
  })
  void shouldAddSevenDaysPerNumberWhenWeekly(LocalDate hoje, String esperados) {
    assertThat(CalculoParcelas.vencimentosSemanais(hoje, 3))
        .containsExactlyElementsOf(datas(esperados));
  }

  private static void assertSomaExata(BigDecimal total, int parcelas) {
    List<BigDecimal> valores = CalculoParcelas.dividir(total, parcelas);

    assertThat(valores).hasSize(parcelas).allMatch(valor -> valor.scale() == 2);
    assertThat(valores.stream().reduce(BigDecimal.ZERO, BigDecimal::add))
        .isEqualByComparingTo(total);
    assertThat(valores.subList(0, parcelas - 1))
        .allMatch(valor -> valor.equals(valores.get(0)))
        .allMatch(valor -> valor.compareTo(valores.get(parcelas - 1)) <= 0);
  }

  private static List<LocalDate> datas(String separadasPorEspaco) {
    return Arrays.stream(separadasPorEspaco.trim().split(" ")).map(LocalDate::parse).toList();
  }
}
