package br.com.mecanicasaojorge.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import tools.jackson.databind.annotation.JsonDeserialize;

/** Desconto em reais da OS (F19, premissa 1). O teto pela soma dos itens e do service. */
public record DescontoRequest(
    @Schema(description = "Valor em reais, com ate 2 casas decimais", example = "50.00")
        @JsonDeserialize(using = DecimalEstritoOuNuloDeserializer.class)
        @NotNull(message = DESCONTO_INVALIDO)
        @PositiveOrZero(message = DESCONTO_INVALIDO)
        @Digits(integer = 8, fraction = 2, message = DESCONTO_INVALIDO)
        BigDecimal desconto) {

  public static final String DESCONTO_INVALIDO =
      "O desconto deve ser um valor igual ou maior que zero, com até 2 casas decimais";
}
