package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.FormaPagamento;
import java.math.BigDecimal;
import java.time.LocalDate;

/** Pagamento registrado, o lancamento gerado e o estado atualizado da parcela (F22). */
public record PagamentoResponse(
    Long id,
    BigDecimal valor,
    FormaPagamento formaPagamento,
    LocalDate data,
    Long lancamentoId,
    ParcelaEstadoResponse parcela) {

  /** Sem valores no log: o DEBUG do Spring imprime o {@code toString} da resposta. */
  @Override
  public String toString() {
    return "PagamentoResponse[id=" + id + ", lancamentoId=" + lancamentoId + "]";
  }
}
