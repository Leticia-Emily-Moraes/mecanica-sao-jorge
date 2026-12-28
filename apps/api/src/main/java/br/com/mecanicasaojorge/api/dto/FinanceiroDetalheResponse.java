package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Detalhe de um lancamento financeiro (F23), com os nomes do ADR-067. O {@link #toString()} nao
 * imprime o conteudo.
 */
public record FinanceiroDetalheResponse(
    Long id,
    TipoLancamento tipo,
    BigDecimal valor,
    @Schema(nullable = true) String descricao,
    LocalDate data,
    @Schema(nullable = true, description = "Nula em lancamento manual") Origem origem) {

  /** Pagamento que gerou o lancamento e a OS da parcela paga. */
  public record Origem(Long pagamentoId, Long ordemServicoId, ParcelaOrigemResponse parcela) {}

  @Override
  public String toString() {
    return "FinanceiroDetalheResponse";
  }
}
