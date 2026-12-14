package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.MovimentacaoEstoque;
import org.springframework.data.jpa.repository.JpaRepository;

/** Acesso as movimentacoes de estoque. Consultas de historico chegam com a F16. */
public interface MovimentacaoEstoqueRepository extends JpaRepository<MovimentacaoEstoque, Long> {}
