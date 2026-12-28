package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.dto.PagamentoCreateRequest;
import br.com.mecanicasaojorge.api.dto.PagamentoResponse;
import br.com.mecanicasaojorge.api.dto.ParcelaEstadoResponse;
import br.com.mecanicasaojorge.api.entity.Financeiro;
import br.com.mecanicasaojorge.api.entity.Pagamento;
import br.com.mecanicasaojorge.api.entity.Parcela;
import br.com.mecanicasaojorge.api.entity.StatusParcela;
import br.com.mecanicasaojorge.api.exception.AppError;
import br.com.mecanicasaojorge.api.exception.ChaveIdempotenciaReutilizadaException;
import br.com.mecanicasaojorge.api.exception.DataPagamentoFuturaException;
import br.com.mecanicasaojorge.api.exception.PagamentoExcedeSaldoException;
import br.com.mecanicasaojorge.api.exception.ParcelaNaoEncontradaException;
import br.com.mecanicasaojorge.api.exception.ParcelaQuitadaException;
import br.com.mecanicasaojorge.api.mapper.PagamentoMapper;
import br.com.mecanicasaojorge.api.repository.PagamentoRepository;
import br.com.mecanicasaojorge.api.repository.ParcelaRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Registro de recebimento de parcela (F22). Pagamento e lancamento saem na mesma transacao
 * (ADR-064), com a parcela travada (ADR-065). O log leva so ids e o resultado, nunca valores.
 */
@Service
public class PagamentoService {

  private static final Logger LOG = LoggerFactory.getLogger(PagamentoService.class);
  private static final ZoneId FUSO_DA_OFICINA = ZoneId.of("America/Sao_Paulo");
  private static final String INDICE_CHAVE = "uk_pagamentos_chave_idempotencia";

  private final ParcelaRepository parcelaRepository;
  private final PagamentoRepository pagamentoRepository;
  private final FinanceiroService financeiroService;
  private final PagamentoMapper pagamentoMapper;
  private final Clock clock;

  public PagamentoService(
      ParcelaRepository parcelaRepository,
      PagamentoRepository pagamentoRepository,
      FinanceiroService financeiroService,
      PagamentoMapper pagamentoMapper,
      Clock clock) {
    this.parcelaRepository = parcelaRepository;
    this.pagamentoRepository = pagamentoRepository;
    this.financeiroService = financeiroService;
    this.pagamentoMapper = pagamentoMapper;
    this.clock = clock;
  }

  /**
   * @param request entrada ja validada pelo Bean Validation (valor positivo com ate 2 casas)
   * @param chaveIdempotencia cabecalho {@code Idempotency-Key}, opcional; a mesma chave com o mesmo
   *     conteudo devolve a resposta original sem gravar
   * @param usuarioId identificador de quem registrou, so para rastreio no log
   * @throws DataPagamentoFuturaException data depois de hoje em Sao Paulo (400)
   * @throws ParcelaNaoEncontradaException parcela inexistente (404)
   * @throws ParcelaQuitadaException parcela sem saldo (422)
   * @throws PagamentoExcedeSaldoException valor maior que o saldo (422)
   */
  @Transactional
  public PagamentoResponse registrar(
      Long parcelaId,
      PagamentoCreateRequest request,
      String chaveIdempotencia,
      String usuarioId) {
    LocalDate hoje = LocalDate.now(clock.withZone(FUSO_DA_OFICINA));
    LocalDate data = request.data() == null ? hoje : request.data();
    BigDecimal valor = emReais(request.valor());
    Idempotencia envio =
        Idempotencia.de(
            chaveIdempotencia, parcelaId, valor, request.formaPagamento(), request.data());
    if (data.isAfter(hoje)) {
      throw new DataPagamentoFuturaException();
    }
    // Primeira consulta da transacao: nada pode ser lido antes do lock (ADR-065).
    Parcela parcela =
        parcelaRepository
            .buscarParaAtualizar(parcelaId)
            .orElseThrow(() -> recusar(parcelaId, usuarioId, new ParcelaNaoEncontradaException()));
    BigDecimal previsto = emReais(parcela.getValorPrevisto());
    // Antes do saldo: o reenvio de um recebimento que quitou a parcela nao pode virar 422.
    if (envio != null) {
      Optional<Pagamento> anterior =
          pagamentoRepository.findByChaveIdempotencia(envio.chave());
      if (anterior.isPresent()) {
        return repetir(anterior.get(), envio, parcela, previsto, usuarioId);
      }
    }
    BigDecimal pagoAntes = emReais(pagamentoRepository.somarPorParcela(parcelaId));
    conferirSaldo(parcela, previsto, pagoAntes, valor, hoje, usuarioId);
    ParcelaEstadoResponse estado =
        estado(
            parcela,
            previsto,
            pagoAntes.add(valor),
            status(parcela, previsto, pagoAntes.add(valor), hoje));

    Pagamento novo = pagamentoMapper.toEntity(request, parcela, valor, data);
    if (envio != null) {
      novo.setChaveIdempotencia(envio.chave());
      novo.setHashConteudo(envio.hash());
      novo.setStatusResposta(estado.status());
    }
    Pagamento pagamento = gravar(novo);
    Financeiro lancamento = financeiroService.registrarEntrada(pagamento);

    LOG.info(
        "pagamentos.registrar resultado=registrado parcelaId={} pagamentoId={} lancamentoId={} "
            + "usuarioId={}",
        parcelaId,
        pagamento.getId(),
        lancamento.getId(),
        usuarioId);
    return pagamentoMapper.toResponse(pagamento, lancamento.getId(), estado);
  }

  private PagamentoResponse repetir(
      Pagamento original,
      Idempotencia envio,
      Parcela parcela,
      BigDecimal previsto,
      String usuarioId) {
    // O resumo inclui a parcela: chave usada em outra parcela tambem e outro conteudo.
    envio.conferir(original.getHashConteudo());
    BigDecimal pago =
        emReais(pagamentoRepository.somarPorParcelaAte(parcela.getId(), original.getId()));
    Long lancamentoId = financeiroService.lancamentoDoPagamento(original.getId());
    LOG.info(
        "pagamentos.registrar resultado=repetido parcelaId={} pagamentoId={} usuarioId={}",
        parcela.getId(),
        original.getId(),
        usuarioId);
    return pagamentoMapper.toResponse(
        original,
        lancamentoId,
        estado(parcela, previsto, pago, original.getStatusResposta()));
  }

  /** Mesma chave gravada ao mesmo tempo em outra parcela: o lock nao cobre, o indice sim. */
  private Pagamento gravar(Pagamento pagamento) {
    try {
      return pagamentoRepository.save(pagamento);
    } catch (DataIntegrityViolationException ex) {
      if (String.valueOf(ex.getMostSpecificCause().getMessage()).contains(INDICE_CHAVE)) {
        throw new ChaveIdempotenciaReutilizadaException();
      }
      throw ex;
    }
  }

  private void conferirSaldo(
      Parcela parcela,
      BigDecimal previsto,
      BigDecimal pago,
      BigDecimal valor,
      LocalDate hoje,
      String usuarioId) {
    if (status(parcela, previsto, pago, hoje) == StatusParcela.PAGO) {
      throw recusar(parcela.getId(), usuarioId, new ParcelaQuitadaException());
    }
    if (valor.compareTo(CalculoStatusParcela.saldo(previsto, pago)) > 0) {
      throw recusar(parcela.getId(), usuarioId, new PagamentoExcedeSaldoException());
    }
  }

  private static ParcelaEstadoResponse estado(
      Parcela parcela, BigDecimal previsto, BigDecimal pago, StatusParcela status) {
    return new ParcelaEstadoResponse(
        parcela.getId(),
        previsto,
        pago,
        emReais(CalculoStatusParcela.saldo(previsto, pago)),
        status);
  }

  private static StatusParcela status(
      Parcela parcela, BigDecimal previsto, BigDecimal pago, LocalDate hoje) {
    return CalculoStatusParcela.calcular(previsto, pago, parcela.getDataVencimento(), hoje);
  }

  private static AppError recusar(Long parcelaId, String usuarioId, AppError erro) {
    LOG.info(
        "pagamentos.registrar resultado=recusado motivo={} parcelaId={} usuarioId={}",
        erro.getCodigo(),
        parcelaId,
        usuarioId);
    return erro;
  }

  /** Escala 2 sem arredondar: valor com mais casas e erro de programacao, nao ajuste. */
  private static BigDecimal emReais(BigDecimal valor) {
    return valor.setScale(2, RoundingMode.UNNECESSARY);
  }
}
