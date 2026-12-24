package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.OrdemServicoPeca;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Itens de peca das ordens de servico. */
public interface OrdemServicoPecaRepository extends JpaRepository<OrdemServicoPeca, Long> {

  /** Itens da OS com o catalogo na mesma consulta, na ordem de inclusao. */
  @Query(
      "select i from OrdemServicoPeca i join fetch i.peca where i.ordem.id = :ordemId "
          + "order by i.id")
  List<OrdemServicoPeca> listarPorOrdem(@Param("ordemId") Long ordemId);

  /** Item so se for da OS. Sem {@code join fetch}: a peca nao e lida antes do lock (ADR-060). */
  Optional<OrdemServicoPeca> findByIdAndOrdemId(Long id, Long ordemId);

  /** Soma dos subtotais calculados pelo banco (ADR-005). */
  @Query("select coalesce(sum(i.subtotal), 0) from OrdemServicoPeca i where i.ordem.id = :ordemId")
  BigDecimal somarSubtotais(@Param("ordemId") Long ordemId);

  /**
   * Quantidade total de cada peca da OS, em ordem de id da peca. So ids e somas: a peca nao e lida
   * antes do lock (ADR-062, regra 3).
   */
  @Query(
      "select i.peca.id as pecaId, sum(i.quantidade) as quantidade from OrdemServicoPeca i "
          + "where i.ordem.id = :ordemId group by i.peca.id order by i.peca.id")
  List<QuantidadePorPeca> somarQuantidadePorPeca(@Param("ordemId") Long ordemId);

  /** Total de uma peca na OS. */
  interface QuantidadePorPeca {
    Long getPecaId();

    Long getQuantidade();
  }
}
