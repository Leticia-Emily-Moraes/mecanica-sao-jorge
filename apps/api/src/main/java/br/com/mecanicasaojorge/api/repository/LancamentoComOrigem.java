package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Projecao de leitura do lancamento com a origem do pagamento. Do cliente so vem o nome. O {@link
 * #toString()} nao imprime o conteudo.
 */
public record LancamentoComOrigem(
    Long id,
    TipoLancamento tipo,
    BigDecimal valor,
    LocalDate data,
    String descricao,
    Long pagamentoId,
    Long ordemServicoId,
    Long clienteId,
    String clienteNome,
    Integer parcelaNumero,
    Integer parcelaTotal) {

  @Override
  public String toString() {
    return "LancamentoComOrigem";
  }
}
