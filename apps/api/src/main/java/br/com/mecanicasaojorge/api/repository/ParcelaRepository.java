package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.Parcela;
import org.springframework.data.jpa.repository.JpaRepository;

/** Acesso as parcelas. */
public interface ParcelaRepository extends JpaRepository<Parcela, Long> {

  boolean existsByOrdemId(Long ordemId);
}
