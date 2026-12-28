package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.Pagamento;
import java.math.BigDecimal;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Acesso aos pagamentos. */
public interface PagamentoRepository extends JpaRepository<Pagamento, Long> {

  /** Total ja pago da parcela; zero sem pagamentos. Chamar depois do lock da parcela (ADR-065). */
  @Query("select coalesce(sum(p.valor), 0) from Pagamento p where p.parcela.id = :parcelaId")
  BigDecimal somarPorParcela(@Param("parcelaId") Long parcelaId);

  /**
   * Total pago da parcela ate o pagamento informado, inclusive. A ordem dos ids segue a do lock da
   * parcela. A F22 (estorno) deve rever a resposta repetida que usa esta soma.
   */
  @Query(
      "select coalesce(sum(p.valor), 0) from Pagamento p "
          + "where p.parcela.id = :parcelaId and p.id <= :pagamentoId")
  BigDecimal somarPorParcelaAte(
      @Param("parcelaId") Long parcelaId, @Param("pagamentoId") Long pagamentoId);

  /** Chamar depois do lock da parcela, pelo mesmo motivo de {@link #somarPorParcela}. */
  Optional<Pagamento> findByChaveIdempotencia(String chaveIdempotencia);
}
