package br.com.mecanicasaojorge.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import tools.jackson.databind.annotation.JsonDeserialize;

/** Ocupacao de vaga. A data de entrada vem do servidor: nao ha campo para ela (D3). */
public record OcupacaoVagaRequest(
    @Schema(example = "12")
        @JsonDeserialize(using = IdEstritoOuNuloDeserializer.class)
        @NotNull(message = VEICULO_OBRIGATORIO)
        @Positive(message = VEICULO_OBRIGATORIO)
        Long veiculoId) {

  public static final String VEICULO_OBRIGATORIO = "Informe um veículo válido";
}
