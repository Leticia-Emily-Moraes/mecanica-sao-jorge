package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.StatusOS;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import tools.jackson.databind.annotation.JsonDeserialize;

/**
 * Entrada da mudanca de status da OS. Objeto, e nao o valor solto, para ganhar campos opcionais
 * depois (F21) sem quebrar quem ja usa; campo desconhecido e ignorado.
 */
@Schema(description = "Mudanca de status da ordem de servico")
public record TransicaoStatusRequest(
    @Schema(description = "Status de destino", example = "EM_ANALISE")
        @NotNull(message = STATUS_INVALIDO)
        @JsonDeserialize(using = StatusOsEstritoOuNuloDeserializer.class)
        StatusOS status) {

  public static final String STATUS_INVALIDO = "os.form.status.invalido";
}
