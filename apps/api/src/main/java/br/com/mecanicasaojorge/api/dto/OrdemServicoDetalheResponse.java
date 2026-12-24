package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.StatusOS;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/**
 * Detalhe da OS (ADR-059). Do cliente so id e nome; sem CPF, endereco ou contato. O {@code
 * toString} leva so o id.
 */
public record OrdemServicoDetalheResponse(
    Long id,
    StatusOS status,
    Instant dataAbertura,
    LocalDate previsaoEntrega,
    String descricaoProblema,
    ClienteResumo cliente,
    VeiculoOsDetalhe veiculo,
    List<ItemServicoResponse> itensServico,
    List<ItemPecaResponse> itensPecas,
    BigDecimal subtotalServicos,
    BigDecimal subtotalPecas,
    BigDecimal desconto,
    BigDecimal valorTotal) {

  @Override
  public String toString() {
    return "OrdemServicoDetalheResponse[id=" + id + "]";
  }
}
