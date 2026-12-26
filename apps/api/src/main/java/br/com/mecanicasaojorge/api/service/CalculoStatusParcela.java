package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.entity.StatusParcela;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.stream.IntStream;

/**
 * Unica definicao da precedencia do status da parcela, usada pela resposta e pelo filtro.
 *
 * <p>O status depende de tres fatos: quitada ({@code pago >= previsto}), vencida ({@code vencimento
 * < hoje}) e com pagamento ({@code pago > 0}). Para filtrar no banco, a consulta calcula os mesmos
 * tres fatos como um codigo de 0 a 7 ({@code QUITADA + VENCIDA + COM_PAGAMENTO}) e recebe daqui os
 * codigos que resultam nos status pedidos.
 */
final class CalculoStatusParcela {

  private static final int QUITADA = 4;
  private static final int VENCIDA = 2;
  private static final int COM_PAGAMENTO = 1;

  private CalculoStatusParcela() {}

  /**
   * Unica definicao do saldo: previsto menos pago, nunca negativo. Aceita tambem somas de varias
   * parcelas, desde que todas estejam em aberto (nelas o piso em zero nunca atua).
   */
  static BigDecimal saldo(BigDecimal valorPrevisto, BigDecimal valorPago) {
    return valorPrevisto.subtract(valorPago).max(BigDecimal.ZERO);
  }

  static StatusParcela calcular(
      BigDecimal valorPrevisto, BigDecimal valorPago, LocalDate vencimento, LocalDate hoje) {
    return classificar(
        valorPago.compareTo(valorPrevisto) >= 0, vencimento.isBefore(hoje), valorPago.signum() > 0);
  }

  /** Quanto falta receber; nunca negativo. */
  static BigDecimal saldo(BigDecimal valorPrevisto, BigDecimal valorPago) {
    return valorPrevisto.subtract(valorPago).max(BigDecimal.ZERO);
  }

  /** Codigos de fatos (0 a 7) cujo status esta entre os pedidos. */
  static List<Integer> codigosDe(Collection<StatusParcela> status) {
    return IntStream.range(0, 8)
        .filter(
            codigo ->
                status.contains(
                    classificar(
                        (codigo & QUITADA) != 0,
                        (codigo & VENCIDA) != 0,
                        (codigo & COM_PAGAMENTO) != 0)))
        .boxed()
        .toList();
  }

  private static StatusParcela classificar(boolean quitada, boolean vencida, boolean comPagamento) {
    if (quitada) {
      return StatusParcela.PAGO;
    }
    if (vencida) {
      return StatusParcela.ATRASADO;
    }
    return comPagamento ? StatusParcela.PARCIAL : StatusParcela.PENDENTE;
  }
}
