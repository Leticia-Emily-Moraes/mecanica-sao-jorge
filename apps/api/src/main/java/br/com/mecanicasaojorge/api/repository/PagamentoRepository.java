package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.Pagamento;
import java.math.BigDecimal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Acesso aos pagamentos. */
public interface PagamentoRepository extends JpaRepository<Pagamento, Long> {

  /** Total ja pago da parcela; zero sem pagamentos. Chamar depois do lock da parcela (ADR-065). */
  @Query("select coalesce(sum(p.valor), 0) from Pagamento p where p.parcela.id = :parcelaId")
  BigDecimal somarPorParcela(@Param("parcelaId") Long parcelaId);
}
