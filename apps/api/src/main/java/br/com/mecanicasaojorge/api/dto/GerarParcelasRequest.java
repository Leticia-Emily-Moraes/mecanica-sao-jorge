package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.Periodicidade;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import tools.jackson.databind.annotation.JsonDeserialize;

/** Entrada da geracao de parcelas de uma OS (F21). */
@DiaVencimentoPorPeriodicidade
@Schema(description = "Geracao de parcelas da ordem de servico")
public record GerarParcelasRequest(
    @Schema(description = "De 1 a 12", example = "3")
        @JsonDeserialize(using = InteiroEstritoOuNuloDeserializer.class)
        @NotNull(message = ParcelasChaves.NUMERO_INVALIDO)
        @Min(value = 1, message = ParcelasChaves.NUMERO_INVALIDO)
        @Max(value = MAXIMO_DE_PARCELAS, message = ParcelasChaves.NUMERO_INVALIDO)
        Integer numeroParcelas,
    @Schema(example = "MENSAL")
        @JsonDeserialize(using = PeriodicidadeEstritaOuNulaDeserializer.class)
        @NotNull(message = ParcelasChaves.PERIODICIDADE_INVALIDA)
        Periodicidade periodicidade,
    @Schema(
            description = "De 1 a 31; obrigatorio em MENSAL e proibido em SEMANAL",
            example = "10",
            nullable = true)
        @JsonDeserialize(using = DiaVencimentoDeserializer.class)
        @Min(value = 1, message = ParcelasChaves.DIA_FAIXA)
        @Max(value = 31, message = ParcelasChaves.DIA_FAIXA)
        Integer diaVencimento) {

  /** Teto assumido para uma oficina de pequeno porte (F21, premissa 8). */
  public static final int MAXIMO_DE_PARCELAS = 12;
}
