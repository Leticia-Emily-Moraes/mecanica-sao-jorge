package br.com.mecanicasaojorge.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

/** Servico criado (F11). Mesmos nomes de campo da listagem (F05a). Catalogo sem dado pessoal. */
@Schema(description = "Servico do catalogo")
public record ServicoResponse(
    @Schema(example = "3") Long id,
    @Schema(example = "Troca de óleo") String nome,
    @Schema(description = "Valor padrao da mao de obra", example = "60.00")
        BigDecimal valorPadraoMaoObra,
    @Schema(description = "Tempo estimado em horas decimais", example = "1.50")
        BigDecimal tempoEstimadoHoras,
    @Schema(example = "true") boolean ativo) {}
