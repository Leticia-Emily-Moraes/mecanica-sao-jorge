package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.Peca;
import jakarta.persistence.LockModeType;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Acesso ao catalogo de pecas. Busca textual conforme o ADR-017 e o ADR-034. */
public interface PecaRepository extends JpaRepository<Peca, Long> {

  /**
   * Indica se ja existe peca, ativa ou inativa, com o codigo. Sem {@code IgnoreCase}: caixa e
   * acento vem da collation da coluna (V10), e {@code upper()} abandonaria o indice (ADR-049).
   */
  boolean existsByCodigo(String codigo);

  /**
   * Le a peca com lock pessimista de escrita ({@code select ... for update}, ADR-047): quem altera
   * o saldo espera o commit da transacao anterior e le o saldo ja atualizado. Exige transacao.
   */
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select p from Peca p where p.id = :id")
  Optional<Peca> buscarParaAtualizar(@Param("id") Long id);

  /**
   * Trava varias pecas numa consulta so, em ordem de id, para duas transacoes com pecas em comum
   * nao entrarem em deadlock (ADR-047, regra 5). Exige transacao.
   */
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select p from Peca p where p.id in :ids order by p.id")
  List<Peca> buscarVariasParaAtualizar(@Param("ids") Collection<Long> ids);

  /**
   * Busca por trecho de nome ou codigo. O padrao chega pronto do service, com {@code %} nas pontas
   * e {@code !} como escape. Sem {@code lower()}: a insensibilidade a caixa e acento vem da
   * collation das colunas (V10). Nao filtra por {@code ativo}.
   *
   * @param texto padrao {@code like}, ou {@code null} para nao filtrar
   */
  @Query(
      """
      select p from Peca p
      where (:texto is null
             or p.nome like :texto escape '!'
             or p.codigo like :texto escape '!')
      """)
  Page<Peca> buscar(@Param("texto") String texto, Pageable pageable);
}
