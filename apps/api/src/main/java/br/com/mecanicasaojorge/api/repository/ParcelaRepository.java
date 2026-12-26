package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.Parcela;
import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.Collection;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Acesso as parcelas. */
public interface ParcelaRepository extends JpaRepository<Parcela, Long> {

  /**
   * Parcelas com a soma dos pagamentos, comum a pagina e a contagem. A F22 (estorno) deve ignorar
   * pagamentos cancelados dentro desta subconsulta.
   */
  String ORIGEM =
      """
       from Parcela p
       join p.ordem o
       join o.cliente c
       left join (
           select pg.parcela.id as parcelaId, sum(pg.valor) as total
           from Pagamento pg
           group by pg.parcela.id) s on s.parcelaId = p.id
      """;

  /**
   * Os tres fatos do status num codigo de 0 a 7. A precedencia entre eles fica so no service
   * ({@code CalculoStatusParcela}), que informa quais codigos entram.
   */
  String FILTRO =
      """
       where (case when coalesce(s.total, 0) >= p.valorPrevisto then 4 else 0 end
              + case when p.dataVencimento < :hoje then 2 else 0 end
              + case when coalesce(s.total, 0) > 0 then 1 else 0 end) in :codigos
      """;

  boolean existsByOrdemId(Long ordemId);

  /**
   * Parcela com lock de escrita (ADR-065). Precisa ser a primeira consulta da transacao: uma
   * leitura anterior fixa o snapshot e a soma dos pagamentos sairia velha. Sem {@code join fetch},
   * para nao travar OS e cliente.
   */
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select p from Parcela p where p.id = :id")
  Optional<Parcela> buscarParaAtualizar(@Param("id") Long id);

  /** Uma consulta por pagina (sem N+1), ordenada por vencimento e id. */
  @Query(
      value =
          "select new br.com.mecanicasaojorge.api.repository.ParcelaSaldo("
              + "p.id, o.id, c.nome, p.numero, p.totalParcelas, p.dataVencimento, "
              + "p.valorPrevisto, coalesce(s.total, 0))"
              + ORIGEM
              + FILTRO
              + " order by p.dataVencimento, p.id",
      countQuery = "select count(p.id)" + ORIGEM + FILTRO)
  Page<ParcelaSaldo> buscarPorSituacao(
      @Param("hoje") LocalDate hoje,
      @Param("codigos") Collection<Integer> codigos,
      Pageable pageable);
}
