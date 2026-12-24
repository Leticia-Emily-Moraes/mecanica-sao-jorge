package br.com.mecanicasaojorge.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDate;

/** Parcela criada. Sem status: ele e calculado em runtime pela F07a. */
@Schema(description = "Parcela de uma ordem de servico")
public record ParcelaResponse(
    @Schema(example = "1") int numero,
    @Schema(example = "3") int totalParcelas,
    @Schema(example = "100.00") BigDecimal valorPrevisto,
    @Schema(example = "2026-11-10") LocalDate dataVencimento) {}
