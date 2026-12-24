package br.com.mecanicasaojorge.api.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import tools.jackson.databind.annotation.JsonDeserialize;

/** Inclusao de item de servico. O valor vem do catalogo: nao ha campo de preco. */
public record ItemServicoRequest(
    @Schema(example = "4")
        @JsonAlias("servico_id")
        @JsonDeserialize(using = IdEstritoOuNuloDeserializer.class)
        @NotNull(message = SERVICO_OBRIGATORIO)
        @Positive(message = SERVICO_OBRIGATORIO)
        Long servicoId,
    @Schema(description = "Inteiro maior que zero", example = "2")
        @JsonDeserialize(using = InteiroEstritoOuNuloDeserializer.class)
        @NotNull(message = QUANTIDADE_INVALIDA)
        @Positive(message = QUANTIDADE_INVALIDA)
        Integer quantidade) {

  public static final String SERVICO_OBRIGATORIO = "Informe o serviço";
  public static final String QUANTIDADE_INVALIDA =
      "A quantidade deve ser um número inteiro maior que zero";
}
