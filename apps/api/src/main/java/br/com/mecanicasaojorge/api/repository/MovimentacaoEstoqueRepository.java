package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.MovimentacaoEstoque;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.repository.Repository;

/**
 * Acesso as movimentacoes de estoque. So grava e lista: a linha e imutavel (ADR-053) e nao ha
 * delete nem saveAll.
 */
public interface MovimentacaoEstoqueRepository extends Repository<MovimentacaoEstoque, Long> {

  MovimentacaoEstoque save(MovimentacaoEstoque movimentacao);

  /**
   * Historico da peca. A ordem vem do {@code Pageable} (data e id decrescentes, indice {@code
   * idx_mov_peca_data}); o usuario vem junto para o nome sair sem N+1.
   */
  @EntityGraph(attributePaths = "usuario")
  Page<MovimentacaoEstoque> findByPecaId(Long pecaId, Pageable pageable);
}
