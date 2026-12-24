package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.dto.GerarParcelasRequest;
import br.com.mecanicasaojorge.api.dto.ParcelaResponse;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.Parcela;
import br.com.mecanicasaojorge.api.entity.Periodicidade;
import br.com.mecanicasaojorge.api.entity.StatusOS;
import br.com.mecanicasaojorge.api.exception.OrdemServicoNaoEncontradaException;
import br.com.mecanicasaojorge.api.exception.ParcelasJaGeradasException;
import br.com.mecanicasaojorge.api.exception.ParcelasStatusInvalidoException;
import br.com.mecanicasaojorge.api.exception.ParcelasTotalZeroException;
import br.com.mecanicasaojorge.api.mapper.ParcelaMapper;
import br.com.mecanicasaojorge.api.repository.OrdemServicoRepository;
import br.com.mecanicasaojorge.api.repository.ParcelaRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.stream.IntStream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Geracao de parcelas da OS (F21): unica por OS e tudo ou nada. O lock da OS e a primeira consulta
 * (ADR-060), entao a chamada concorrente so le as parcelas depois do commit da primeira. O log leva
 * so ids de OS e parcela.
 */
@Service
public class OrdemServicoParcelaService {

  private static final Logger LOG = LoggerFactory.getLogger(OrdemServicoParcelaService.class);

  private static final ZoneId FUSO_DA_OFICINA = ZoneId.of("America/Sao_Paulo");

  private static final String LOG_RECUSA = "ordens-servico.parcelas.recusada ordemId={} motivo={}";

  private final OrdemServicoRepository ordemServicoRepository;
  private final ParcelaRepository parcelaRepository;
  private final ParcelaMapper parcelaMapper;
  private final Clock clock;

  public OrdemServicoParcelaService(
      OrdemServicoRepository ordemServicoRepository,
      ParcelaRepository parcelaRepository,
      ParcelaMapper parcelaMapper,
      Clock clock) {
    this.ordemServicoRepository = ordemServicoRepository;
    this.parcelaRepository = parcelaRepository;
    this.parcelaMapper = parcelaMapper;
    this.clock = clock;
  }

  /**
   * Gera as parcelas do total da OS; a data de referencia e hoje em Sao Paulo, inclusive para OS
   * ENTREGUE. O status da OS nao muda.
   *
   * @throws OrdemServicoNaoEncontradaException OS inexistente (404)
   * @throws ParcelasStatusInvalidoException OS fora de FINALIZADA ou ENTREGUE (409)
   * @throws ParcelasJaGeradasException OS que ja tem parcelas (409)
   * @throws ParcelasTotalZeroException total menor ou igual a zero (422)
   */
  @Transactional
  public List<ParcelaResponse> gerar(Long ordemId, GerarParcelasRequest request) {
    OrdemServico ordem =
        ordemServicoRepository
            .buscarParaAtualizar(ordemId)
            .orElseThrow(OrdemServicoNaoEncontradaException::new);
    conferirPreCondicoes(ordem);
    List<Parcela> salvas = parcelaRepository.saveAll(montar(ordem, request));
    registrarAposCommit(ordemId, salvas.stream().map(Parcela::getId).toList());
    return parcelaMapper.toResponse(salvas);
  }

  private void conferirPreCondicoes(OrdemServico ordem) {
    if (ordem.getStatus() != StatusOS.FINALIZADA && ordem.getStatus() != StatusOS.ENTREGUE) {
      LOG.info(LOG_RECUSA, ordem.getId(), "STATUS");
      throw new ParcelasStatusInvalidoException();
    }
    if (parcelaRepository.existsByOrdemId(ordem.getId())) {
      LOG.info(LOG_RECUSA, ordem.getId(), "JA_GERADAS");
      throw new ParcelasJaGeradasException();
    }
    if (ordem.getValorTotal().signum() <= 0) {
      LOG.info(LOG_RECUSA, ordem.getId(), "TOTAL_ZERO");
      throw new ParcelasTotalZeroException();
    }
  }

  private List<Parcela> montar(OrdemServico ordem, GerarParcelasRequest request) {
    int numeroParcelas = request.numeroParcelas();
    LocalDate hoje = LocalDate.now(clock.withZone(FUSO_DA_OFICINA));
    List<LocalDate> vencimentos =
        request.periodicidade() == Periodicidade.MENSAL
            ? CalculoParcelas.vencimentosMensais(hoje, request.diaVencimento(), numeroParcelas)
            : CalculoParcelas.vencimentosSemanais(hoje, numeroParcelas);
    List<BigDecimal> valores = CalculoParcelas.dividir(ordem.getValorTotal(), numeroParcelas);
    return IntStream.range(0, numeroParcelas)
        .mapToObj(
            indice ->
                Parcela.builder()
                    .ordem(ordem)
                    .numero(indice + 1)
                    .totalParcelas(numeroParcelas)
                    .valorPrevisto(valores.get(indice))
                    .dataVencimento(vencimentos.get(indice))
                    .build())
        .toList();
  }

  /** So vale depois do commit: transacao desfeita nao deixa a linha de sucesso. */
  private static void registrarAposCommit(Long ordemId, List<Long> parcelaIds) {
    TransactionSynchronizationManager.registerSynchronization(
        new TransactionSynchronization() {
          @Override
          public void afterCommit() {
            LOG.info(
                "ordens-servico.parcelas.gerada ordemId={} parcelaIds={}", ordemId, parcelaIds);
          }
        });
  }
}
