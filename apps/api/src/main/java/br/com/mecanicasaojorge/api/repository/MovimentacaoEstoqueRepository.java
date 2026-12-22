package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.MovimentacaoEstoque;
import org.springframework.data.repository.Repository;

/**
 * Acesso as movimentacoes de estoque. So grava: a linha e imutavel (ADR-053) e nao ha delete nem
 * saveAll. Consultas de historico chegam com a F16.
 */
public interface MovimentacaoEstoqueRepository extends Repository<MovimentacaoEstoque, Long> {

  MovimentacaoEstoque save(MovimentacaoEstoque movimentacao);
}
