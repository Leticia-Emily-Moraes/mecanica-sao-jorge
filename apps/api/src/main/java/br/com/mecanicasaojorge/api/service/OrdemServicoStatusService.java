package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.dto.OrdemServicoDetalheResponse;
import br.com.mecanicasaojorge.api.dto.TransicaoStatusRequest;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.Peca;
import br.com.mecanicasaojorge.api.entity.StatusOS;
import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import br.com.mecanicasaojorge.api.exception.CampoInvalidoException;
import br.com.mecanicasaojorge.api.exception.OrdemServicoNaoEncontradaException;
import br.com.mecanicasaojorge.api.exception.TokenInvalidoException;
import br.com.mecanicasaojorge.api.exception.TransicaoStatusInvalidaException;
import br.com.mecanicasaojorge.api.repository.OrdemServicoPecaRepository;
import br.com.mecanicasaojorge.api.repository.OrdemServicoPecaRepository.QuantidadePorPeca;
import br.com.mecanicasaojorge.api.repository.OrdemServicoRepository;
import br.com.mecanicasaojorge.api.repository.PecaRepository;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Mudanca de status da OS (F20). Unico ponto, depois da abertura, que grava o status. Status,
 * saldos e movimentacoes do cancelamento sao confirmados ou desfeitos juntos (ADR-062). O log de
 * transicao leva so id da OS, origem, destino e resultado.
 */
@Service
public class OrdemServicoStatusService {

  private static final Logger LOG = LoggerFactory.getLogger(OrdemServicoStatusService.class);

  /** Prefixo do motivo da devolucao; so o id da OS e acrescentado. */
  private static final String MOTIVO_CANCELAMENTO = "Cancelamento da OS ";

  private static final String LOG_TRANSICAO =
      "ordens-servico.status ordemId={} origem={} destino={} resultado={}";

  private final OrdemServicoRepository ordemServicoRepository;
  private final OrdemServicoPecaRepository itemPecaRepository;
  private final PecaRepository pecaRepository;
  private final MovimentacaoEstoqueService movimentacaoEstoqueService;
  private final OrdemServicoService ordemServicoService;

  public OrdemServicoStatusService(
      OrdemServicoRepository ordemServicoRepository,
      OrdemServicoPecaRepository itemPecaRepository,
      PecaRepository pecaRepository,
      MovimentacaoEstoqueService movimentacaoEstoqueService,
      OrdemServicoService ordemServicoService) {
    this.ordemServicoRepository = ordemServicoRepository;
    this.itemPecaRepository = itemPecaRepository;
    this.pecaRepository = pecaRepository;
    this.movimentacaoEstoqueService = movimentacaoEstoqueService;
    this.ordemServicoService = ordemServicoService;
  }

  /**
   * Muda o status sob o lock da OS; ao cancelar, devolve as pecas ao estoque.
   *
   * @param request {@code null} quando a requisicao vem sem corpo
   * @param usuarioId {@code sub} do JWT, autor da devolucao
   * @throws CampoInvalidoException sem corpo (400 no campo {@code status})
   * @throws OrdemServicoNaoEncontradaException OS inexistente (404)
   * @throws TransicaoStatusInvalidaException par fora da matriz, inclusive mesmo status (422)
   */
  @Transactional
  public OrdemServicoDetalheResponse mudarStatus(
      Long ordemId, TransicaoStatusRequest request, String usuarioId) {
    if (request == null) {
      throw new CampoInvalidoException("status", TransicaoStatusRequest.STATUS_INVALIDO);
    }
    Long autor = lerUsuarioId(usuarioId);
    OrdemServico ordem =
        ordemServicoRepository
            .buscarParaAtualizar(ordemId)
            .orElseThrow(OrdemServicoNaoEncontradaException::new);
    StatusOS origem = ordem.getStatus();
    StatusOS destino = request.status();
    if (!TransicoesStatusOS.permite(origem, destino)) {
      LOG.info(LOG_TRANSICAO, ordemId, origem, destino, "RECUSADA");
      throw new TransicaoStatusInvalidaException();
    }
    if (destino == StatusOS.CANCELADA) {
      devolverPecas(ordem, autor);
    }
    ordem.setStatus(destino);
    registrarAceiteAposCommit(ordemId, origem, destino);
    return ordemServicoService.detalhar(ordemId);
  }

  /** {@code ACEITA} so vale depois do commit: transacao desfeita nao deixa a linha (ADR-061). */
  private static void registrarAceiteAposCommit(Long ordemId, StatusOS origem, StatusOS destino) {
    TransactionSynchronizationManager.registerSynchronization(
        new TransactionSynchronization() {
          @Override
          public void afterCommit() {
            LOG.info(LOG_TRANSICAO, ordemId, origem, destino, "ACEITA");
          }
        });
  }

  /** Destinos possiveis agora. Sem lock: orienta a tela, quem decide e o PATCH. */
  @Transactional(readOnly = true)
  public List<StatusOS> listarTransicoes(Long ordemId) {
    OrdemServico ordem =
        ordemServicoRepository
            .findById(ordemId)
            .orElseThrow(OrdemServicoNaoEncontradaException::new);
    return List.copyOf(TransicoesStatusOS.permitidas(ordem.getStatus()));
  }

  /** Um AJUSTE positivo por peca distinta, inclusive inativa; os itens continuam na OS. */
  private void devolverPecas(OrdemServico ordem, Long autor) {
    List<QuantidadePorPeca> totais = itemPecaRepository.somarQuantidadePorPeca(ordem.getId());
    if (totais.isEmpty()) {
      return;
    }
    Map<Long, Peca> pecas =
        pecaRepository
            .buscarVariasParaAtualizar(totais.stream().map(QuantidadePorPeca::getPecaId).toList())
            .stream()
            .collect(Collectors.toMap(Peca::getId, peca -> peca));
    if (pecas.size() != totais.size()) {
      throw new IllegalStateException("Peca da OS nao encontrada na devolucao");
    }
    for (QuantidadePorPeca total : totais) {
      movimentacaoEstoqueService.registrar(
          pecas.get(total.getPecaId()),
          TipoMovimentacao.AJUSTE,
          Math.toIntExact(total.getQuantidade()),
          MOTIVO_CANCELAMENTO + ordem.getId(),
          autor,
          ordem);
    }
  }

  private static Long lerUsuarioId(String subject) {
    try {
      return Long.valueOf(subject);
    } catch (NumberFormatException ex) {
      throw new TokenInvalidoException();
    }
  }
}
