package br.com.mecanicasaojorge.api.repository;

import br.com.mecanicasaojorge.api.entity.Vaga;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VagaRepository extends JpaRepository<Vaga, Long> {

  @EntityGraph(attributePaths = "veiculo")
  List<Vaga> findAllByOrderByNumeroAsc();

  /**
   * {@code SELECT ... FOR UPDATE} so na linha da vaga (sem join, para nao travar o veiculo): a
   * segunda chamada espera a primeira e enxerga a vaga ja ocupada.
   */
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select v from Vaga v where v.id = :id")
  Optional<Vaga> findByIdParaAtualizar(@Param("id") Long id);
}
