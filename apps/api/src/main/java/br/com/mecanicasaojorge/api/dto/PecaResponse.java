package br.com.mecanicasaojorge.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

/** Peca criada (F14). Sem usuario e sem movimentacao no corpo. Catalogo sem dado pessoal. */
@Schema(description = "Peca do catalogo")
public record PecaResponse(
    @Schema(example = "3") Long id,
    @Schema(example = "Filtro de óleo") String nome,
    @Schema(example = "FO-100") String codigo,
    @Schema(example = "18.50") BigDecimal custo,
    @Schema(example = "25.00") BigDecimal precoVenda,
    @Schema(example = "10") int quantidadeEstoque,
    @Schema(example = "5") int estoqueMinimo,
    @Schema(example = "true") boolean ativo,
    @Schema(description = "true quando quantidadeEstoque <= estoqueMinimo", example = "false")
        boolean estoqueBaixo) {}
