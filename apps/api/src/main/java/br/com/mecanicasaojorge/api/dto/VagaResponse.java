package br.com.mecanicasaojorge.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;

/** Vaga da garagem; {@code veiculo} e {@code ocupadaDesde} sao nulos quando ela esta livre. */
public record VagaResponse(
    @Schema(example = "1") Long id,
    @Schema(example = "1") int numero,
    @Schema(nullable = true) VeiculoVagaResponse veiculo,
    @Schema(
            description = "Instante em UTC (ISO-8601)",
            example = "2026-12-25T12:30:00Z",
            nullable = true)
        Instant ocupadaDesde) {}
