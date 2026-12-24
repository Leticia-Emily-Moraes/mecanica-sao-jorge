package br.com.mecanicasaojorge.api.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import tools.jackson.databind.annotation.JsonDeserialize;

/** Inclusao de item de peca. O valor vem do catalogo: nao ha campo de preco. */
public record ItemPecaRequest(
    @Schema(example = "9")
        @JsonAlias("peca_id")
        @JsonDeserialize(using = IdEstritoOuNuloDeserializer.class)
        @NotNull(message = PECA_OBRIGATORIA)
        @Positive(message = PECA_OBRIGATORIA)
        Long pecaId,
    @Schema(description = "Inteiro maior que zero", example = "2")
        @JsonDeserialize(using = InteiroEstritoOuNuloDeserializer.class)
        @NotNull(message = ItemServicoRequest.QUANTIDADE_INVALIDA)
        @Positive(message = ItemServicoRequest.QUANTIDADE_INVALIDA)
        Integer quantidade) {

  public static final String PECA_OBRIGATORIA = "Informe a peça";
}
