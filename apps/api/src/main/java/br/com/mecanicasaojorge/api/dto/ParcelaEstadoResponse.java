package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.StatusParcela;
import java.math.BigDecimal;

/** Estado da parcela depois de um pagamento, com os nomes do {@code GET /api/v1/parcelas}. */
public record ParcelaEstadoResponse(
    Long id,
    BigDecimal valorPrevisto,
    BigDecimal valorPago,
    BigDecimal saldo,
    StatusParcela status) {

  /** Sem valores no log: o DEBUG do Spring imprime o {@code toString} da resposta. */
  @Override
  public String toString() {
    return "ParcelaEstadoResponse[id=" + id + "]";
  }
}
