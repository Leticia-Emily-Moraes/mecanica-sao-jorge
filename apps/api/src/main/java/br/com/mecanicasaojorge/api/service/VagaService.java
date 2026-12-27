package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.dto.OcupacaoVagaRequest;
import br.com.mecanicasaojorge.api.dto.VagaResponse;
import br.com.mecanicasaojorge.api.entity.Vaga;
import br.com.mecanicasaojorge.api.entity.Veiculo;
import br.com.mecanicasaojorge.api.exception.VagaNaoEncontradaException;
import br.com.mecanicasaojorge.api.exception.VagaOcupadaException;
import br.com.mecanicasaojorge.api.exception.VeiculoEmOutraVagaException;
import br.com.mecanicasaojorge.api.exception.VeiculoNaoEncontradoException;
import br.com.mecanicasaojorge.api.mapper.VagaMapper;
import br.com.mecanicasaojorge.api.repository.VagaRepository;
import br.com.mecanicasaojorge.api.repository.VeiculoRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;
import org.hibernate.exception.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Regras de ocupacao das vagas (F48, ADR-068). O log leva so ids, nunca a placa. */
@Service
public class VagaService {

  private static final Logger LOG = LoggerFactory.getLogger(VagaService.class);

  private static final String INDICE_VEICULO = "uk_vagas_veiculo";

  private final VagaRepository vagaRepository;
  private final VeiculoRepository veiculoRepository;
  private final VagaMapper vagaMapper;
  private final Clock clock;

  public VagaService(
      VagaRepository vagaRepository,
      VeiculoRepository veiculoRepository,
      VagaMapper vagaMapper,
      Clock clock) {
    this.vagaRepository = vagaRepository;
    this.veiculoRepository = veiculoRepository;
    this.vagaMapper = vagaMapper;
    this.clock = clock;
  }

  @Transactional(readOnly = true)
  public List<VagaResponse> listar() {
    return vagaRepository.findAllByOrderByNumeroAsc().stream().map(vagaMapper::toResponse).toList();
  }

  /**
   * Ocupa a vaga livre com a hora do servidor. Repetir com o mesmo veiculo devolve a ocupacao como
   * esta. A linha da vaga fica bloqueada ate o fim da transacao.
   *
   * @throws VagaNaoEncontradaException vaga inexistente (404)
   * @throws VeiculoNaoEncontradoException veiculo inexistente (404)
   * @throws VagaOcupadaException vaga com outro veiculo (409)
   * @throws VeiculoEmOutraVagaException veiculo ja em outra vaga, inclusive na corrida (409)
   */
  @Transactional
  public VagaResponse ocupar(Long vagaId, OcupacaoVagaRequest request, String usuarioId) {
    Long veiculoId = request.veiculoId();
    Vaga vaga = bloquear(vagaId);
    Veiculo veiculo =
        veiculoRepository.findById(veiculoId).orElseThrow(VeiculoNaoEncontradoException::new);
    if (vaga.getVeiculo() != null) {
      if (vaga.getVeiculo().getId().equals(veiculoId)) {
        return vagaMapper.toResponse(vaga);
      }
      LOG.info(
          "vagas.ocupar.vagaOcupada vagaId={} veiculoId={} usuarioId={}",
          vagaId,
          veiculoId,
          usuarioId);
      throw new VagaOcupadaException();
    }
    // Microssegundo e a precisao da coluna: a resposta do PUT e igual a das leituras seguintes.
    vaga.ocupar(veiculo, Instant.now(clock).truncatedTo(ChronoUnit.MICROS));
    gravar(vaga, veiculoId, usuarioId);
    LOG.info("vagas.ocupar vagaId={} veiculoId={} usuarioId={}", vagaId, veiculoId, usuarioId);
    return vagaMapper.toResponse(vaga);
  }

  /**
   * Libera a vaga e apaga a data de entrada; em vaga ja livre nao muda nada.
   *
   * @throws VagaNaoEncontradaException vaga inexistente (404)
   */
  @Transactional
  public void liberar(Long vagaId, String usuarioId) {
    bloquear(vagaId).liberar();
    LOG.info("vagas.liberar vagaId={} usuarioId={}", vagaId, usuarioId);
  }

  private Vaga bloquear(Long vagaId) {
    return vagaRepository
        .findByIdParaAtualizar(vagaId)
        .orElseThrow(VagaNaoEncontradaException::new);
  }

  /** O flush faz o indice unico do veiculo falhar aqui dentro, onde vira conflito de dominio. */
  private void gravar(Vaga vaga, Long veiculoId, String usuarioId) {
    try {
      vagaRepository.saveAndFlush(vaga);
    } catch (DataIntegrityViolationException ex) {
      if (!violaIndiceDeVeiculo(ex)) {
        throw ex;
      }
      LOG.info(
          "vagas.ocupar.veiculoEmOutraVaga vagaId={} veiculoId={} usuarioId={}",
          vaga.getId(),
          veiculoId,
          usuarioId);
      throw new VeiculoEmOutraVagaException();
    }
  }

  private static boolean violaIndiceDeVeiculo(Throwable erro) {
    for (Throwable atual = erro; atual != null; atual = atual.getCause()) {
      if (atual instanceof ConstraintViolationException violacao) {
        String nome = violacao.getConstraintName();
        return nome != null && nome.toLowerCase(Locale.ROOT).endsWith(INDICE_VEICULO);
      }
    }
    return false;
  }
}
