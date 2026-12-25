package br.com.mecanicasaojorge.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/** Veiculo na vaga: so o necessario para reconhecer o carro, sem dado do dono. */
public record VeiculoVagaResponse(
    @Schema(example = "12") Long id,
    @Schema(example = "Uno") String modelo,
    @Schema(example = "ABC1D23") String placa) {

  /** O padrao do record imprimiria a placa no log de depuracao do Spring MVC. */
  @Override
  public String toString() {
    return "VeiculoVagaResponse[id=" + id + "]";
  }
}
