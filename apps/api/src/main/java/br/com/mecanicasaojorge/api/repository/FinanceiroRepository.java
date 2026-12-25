package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.Financeiro;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Lancamentos financeiros. A escrita passa so pelo {@code FinanceiroService} (ADR-064). */
public interface FinanceiroRepository extends JpaRepository<Financeiro, Long> {

  /** Lancamento com o caminho ate a OS de origem numa consulta so; manual vem sem pagamento. */
  @Query(
      """
      select f from Financeiro f
      left join fetch f.pagamento p
      left join fetch p.parcela pa
      left join fetch pa.ordem
      where f.id = :id
      """)
  Optional<Financeiro> buscarComOrigem(@Param("id") Long id);
}
