package br.com.mecanicasaojorge.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/** Posicao da parcela paga dentro do parcelamento da OS. */
@Schema(description = "Parcela paga: numero dentro do total")
public record ParcelaOrigemResponse(
    @Schema(example = "2") int numero, @Schema(example = "3") int total) {}
