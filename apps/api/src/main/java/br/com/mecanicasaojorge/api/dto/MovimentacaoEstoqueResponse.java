package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;

/** Movimentacao de estoque gravada; o historico e imutavel (ADR-053). */
@Schema(description = "Movimentacao de estoque de uma peca")
public record MovimentacaoEstoqueResponse(
    @Schema(example = "42") Long id,
    @Schema(example = "SAIDA") TipoMovimentacao tipo,
    @Schema(
            description =
                "Variacao do saldo com sinal: ENTRADA positiva, SAIDA negativa, AJUSTE a "
                    + "diferenca para a contagem",
            example = "-4")
        int quantidade,
    @Schema(example = "10") int quantidadeAnterior,
    @Schema(example = "6") int quantidadePosterior,
    @Schema(example = "Venda no balcao") String motivo,
    @Schema(description = "Instante em UTC, ISO 8601", example = "2026-12-22T12:00:00Z")
        Instant criadoEm,
    UsuarioMovimentacaoResponse usuario) {}
