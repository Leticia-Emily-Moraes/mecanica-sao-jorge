package br.com.mecanicasaojorge.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/** Autor da movimentacao: so id e nome, nunca email (minimizacao LGPD, F16). */
@Schema(description = "Usuario que registrou a movimentacao")
public record UsuarioMovimentacaoResponse(
    @Schema(example = "3") Long id, @Schema(example = "Ana Souza") String nome) {}
