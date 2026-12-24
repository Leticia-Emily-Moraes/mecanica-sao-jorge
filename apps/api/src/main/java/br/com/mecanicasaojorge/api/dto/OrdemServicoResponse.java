package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.StatusOS;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/** Ordem de servico criada (F18). Do cliente e do veiculo, so o mesmo resumo da listagem. */
@Schema(description = "Ordem de servico")
public record OrdemServicoResponse(
    @Schema(example = "101") Long id,
    @Schema(example = "ABERTA") StatusOS status,
    @Schema(description = "Instante em UTC (ISO-8601)", example = "2026-12-24T12:30:00Z")
        Instant dataAbertura,
    @Schema(example = "2026-12-30") LocalDate previsaoEntrega,
    @Schema(example = "Barulho na suspensao dianteira") String descricaoProblema,
    @Schema(example = "0.00") BigDecimal valorTotal,
    ClienteResumo cliente,
    VeiculoResumo veiculo) {

  /** Mostra so o id: o resto e ou pode conter dado pessoal. */
  @Override
  public String toString() {
    return "OrdemServicoResponse[id=" + id + "]";
  }
}
