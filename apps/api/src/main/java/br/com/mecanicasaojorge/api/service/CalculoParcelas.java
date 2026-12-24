package br.com.mecanicasaojorge.api.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.IntStream;

/** Calculo puro de valores e vencimentos das parcelas (F21), sem banco nem relogio. */
final class CalculoParcelas {

  private static final int DIAS_DA_SEMANA = 7;

  private CalculoParcelas() {}

  /** Cada parcela arredondada para baixo em 2 casas; a ultima recebe o restante. */
  static List<BigDecimal> dividir(BigDecimal total, int numeroParcelas) {
    BigDecimal base = total.divide(BigDecimal.valueOf(numeroParcelas), 2, RoundingMode.DOWN);
    BigDecimal ultima =
        total.subtract(base.multiply(BigDecimal.valueOf(numeroParcelas - 1L))).setScale(2);
    List<BigDecimal> valores = new ArrayList<>(numeroParcelas);
    for (int numero = 1; numero < numeroParcelas; numero++) {
      valores.add(base);
    }
    valores.add(ultima);
    return List.copyOf(valores);
  }

  /**
   * Mensal: primeira no mes de {@code geracao} se o dia ainda nao passou (igual a hoje conta), senao
   * no mes seguinte. Cada vencimento parte do mes-base, ajustando ao ultimo dia do mes curto.
   */
  static List<LocalDate> vencimentosMensais(LocalDate geracao, int dia, int numeroParcelas) {
    YearMonth mesDaGeracao = YearMonth.from(geracao);
    YearMonth primeiroMes =
        dia >= geracao.getDayOfMonth() ? mesDaGeracao : mesDaGeracao.plusMonths(1);
    return IntStream.range(0, numeroParcelas)
        .mapToObj(primeiroMes::plusMonths)
        .map(mes -> mes.atDay(Math.min(dia, mes.lengthOfMonth())))
        .toList();
  }

  /** Semanal: a parcela n vence 7 vezes n dias depois da geracao. */
  static List<LocalDate> vencimentosSemanais(LocalDate geracao, int numeroParcelas) {
    return IntStream.rangeClosed(1, numeroParcelas)
        .mapToObj(numero -> geracao.plusDays((long) DIAS_DA_SEMANA * numero))
        .toList();
  }
}
