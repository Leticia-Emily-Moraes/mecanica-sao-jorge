package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import java.math.BigDecimal;
import java.time.LocalDate;

/** Saida do lancamento financeiro (F32). O {@link #toString()} nao imprime o conteudo. */
public record LancamentoResponse(
    Long id,
    TipoLancamento tipo,
    BigDecimal valor,
    String descricao,
    LocalDate data,
    Long ordemServicoId,
    Long pagamentoId) {

  @Override
  public String toString() {
    return "LancamentoResponse";
  }
}
