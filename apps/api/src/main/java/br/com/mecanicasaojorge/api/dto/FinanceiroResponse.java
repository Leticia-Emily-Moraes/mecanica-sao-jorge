package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDate;

/** Item da listagem do financeiro (F31). O {@link #toString()} nao imprime o conteudo. */
@Schema(description = "Lancamento financeiro na listagem, com a origem")
public record FinanceiroResponse(
    @Schema(example = "41") Long id,
    @Schema(example = "ENTRADA") TipoLancamento tipo,
    @Schema(description = "Sempre positivo; o sentido vem do tipo", example = "1250.50")
        BigDecimal valor,
    @Schema(description = "Data do lancamento, sem hora", example = "2026-11-12") LocalDate data,
    @Schema(nullable = true, example = "Aluguel do galpao") String descricao,
    @Schema(description = "Nulo no lancamento manual", nullable = true, example = "7")
        Long pagamentoId,
    @Schema(description = "Nulo no lancamento manual", nullable = true, example = "12")
        Long ordemServicoId,
    @Schema(description = "Nulo no lancamento manual", nullable = true, example = "3")
        Long clienteId,
    @Schema(description = "Nulo no lancamento manual", nullable = true, example = "Maria Souza")
        String clienteNome,
    @Schema(
            description = "Nula no lancamento manual",
            nullable = true,
            example = "{\"numero\":2,\"total\":3}")
        ParcelaOrigemResponse parcela) {

  @Override
  public String toString() {
    return "FinanceiroResponse";
  }
}
