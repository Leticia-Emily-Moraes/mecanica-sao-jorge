package br.com.mecanicasaojorge.api.dto;

/** Veiculo no detalhe da OS. A placa e dado pessoal e nao sai no {@code toString}. */
public record VeiculoOsDetalhe(Long id, String placa, String marca, String modelo) {

  @Override
  public String toString() {
    return "VeiculoOsDetalhe[id=" + id + "]";
  }
}
