package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.OrdemServicoServico;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Itens de servico das ordens de servico. */
public interface OrdemServicoServicoRepository extends JpaRepository<OrdemServicoServico, Long> {

  /** Itens da OS com o catalogo na mesma consulta, na ordem de inclusao. */
  @Query(
      "select i from OrdemServicoServico i join fetch i.servico where i.ordem.id = :ordemId "
          + "order by i.id")
  List<OrdemServicoServico> listarPorOrdem(@Param("ordemId") Long ordemId);

  /** Item so se for da OS informada. */
  Optional<OrdemServicoServico> findByIdAndOrdemId(Long id, Long ordemId);

  /** Soma dos subtotais calculados pelo banco (ADR-005). */
  @Query(
      "select coalesce(sum(i.subtotal), 0) from OrdemServicoServico i where i.ordem.id = :ordemId")
  BigDecimal somarSubtotais(@Param("ordemId") Long ordemId);
}
