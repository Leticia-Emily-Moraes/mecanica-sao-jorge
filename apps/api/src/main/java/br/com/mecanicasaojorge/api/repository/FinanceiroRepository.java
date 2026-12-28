package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.Financeiro;
import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import java.time.LocalDate;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Lancamentos financeiros. A escrita passa so pelo {@code FinanceiroService} (ADR-064). */
public interface FinanceiroRepository extends JpaRepository<Financeiro, Long> {

  /** Lancamento ja gravado com a chave do cabecalho {@code Idempotency-Key}. */
  Optional<Financeiro> findByChaveIdempotencia(String chaveIdempotencia);

  @Query("select f.id from Financeiro f where f.pagamento.id = :pagamentoId")
  Optional<Long> buscarIdPorPagamento(@Param("pagamentoId") Long pagamentoId);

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

  /**
   * Pagina do periodo com a origem numa consulta so (mais o total), da data mais nova para a mais
   * antiga. Limite nulo deixa o lado aberto. A origem vem do pagamento: lancamento manual nao tem.
   */
  @Query(
      value =
          """
          select new br.com.mecanicasaojorge.api.repository.LancamentoComOrigem(
            f.id, f.tipo, f.valor, f.dataMovimento, f.descricao, p.id, o.id, c.id, c.nome,
            pa.numero, pa.totalParcelas)
          from Financeiro f
          left join f.pagamento p
          left join p.parcela pa
          left join pa.ordem o
          left join o.cliente c
          where (:dataInicio is null or f.dataMovimento >= :dataInicio)
            and (:dataFim is null or f.dataMovimento <= :dataFim)
            and (:tipo is null or f.tipo = :tipo)
          order by f.dataMovimento desc, f.id desc
          """,
      countQuery =
          """
          select count(f) from Financeiro f
          where (:dataInicio is null or f.dataMovimento >= :dataInicio)
            and (:dataFim is null or f.dataMovimento <= :dataFim)
            and (:tipo is null or f.tipo = :tipo)
          """)
  Page<LancamentoComOrigem> buscarPorPeriodo(
      @Param("dataInicio") LocalDate dataInicio,
      @Param("dataFim") LocalDate dataFim,
      @Param("tipo") TipoLancamento tipo,
      Pageable pageable);
}
