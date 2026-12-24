package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.Financeiro;
import org.springframework.data.jpa.repository.JpaRepository;

/** Lancamentos financeiros. A escrita passa so pelo {@code FinanceiroService} (ADR-064). */
public interface FinanceiroRepository extends JpaRepository<Financeiro, Long> {}
