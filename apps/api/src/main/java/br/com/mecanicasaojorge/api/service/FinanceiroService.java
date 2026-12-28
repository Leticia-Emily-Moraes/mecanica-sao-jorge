package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.dto.FinanceiroDetalheResponse;
import br.com.mecanicasaojorge.api.dto.FinanceiroResponse;
import br.com.mecanicasaojorge.api.dto.LancamentoManualRequest;
import br.com.mecanicasaojorge.api.dto.LancamentoResponse;
import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.dto.ParcelaOrigemResponse;
import br.com.mecanicasaojorge.api.entity.Financeiro;
import br.com.mecanicasaojorge.api.entity.Pagamento;
import br.com.mecanicasaojorge.api.entity.Parcela;
import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import br.com.mecanicasaojorge.api.exception.DataLancamentoFuturaException;
import br.com.mecanicasaojorge.api.exception.FiltroInvalidoException;
import br.com.mecanicasaojorge.api.exception.LancamentoNaoEncontradoException;
import br.com.mecanicasaojorge.api.mapper.FinanceiroMapper;
import br.com.mecanicasaojorge.api.repository.FinanceiroRepository;
import br.com.mecanicasaojorge.api.repository.LancamentoComOrigem;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Regra dos lancamentos e unico ponto de escrita em {@code financeiro} (ADR-064). */
@Service
public class FinanceiroService {

  private static final Logger LOG = LoggerFactory.getLogger(FinanceiroService.class);
  private static final int TAMANHO_MAXIMO = 100;
  private static final int ANO_MAXIMO = 9999;

  private static final ZoneId FUSO_DA_OFICINA = ZoneId.of("America/Sao_Paulo");

  private final FinanceiroRepository financeiroRepository;
  private final FinanceiroMapper financeiroMapper;
  private final Clock clock;

  public FinanceiroService(
      FinanceiroRepository financeiroRepository, FinanceiroMapper financeiroMapper, Clock clock) {
    this.financeiroRepository = financeiroRepository;
    this.financeiroMapper = financeiroMapper;
    this.clock = clock;
  }

  /**
   * Lancamento manual, sem OS nem pagamento (F32). Sem {@code @Transactional} de proposito: a
   * gravacao e um unico insert, e quem perde a corrida pela chave precisa consultar o vencedor numa
   * transacao nova. O log leva so ids e o tipo, nunca descricao, valor ou chave.
   *
   * @param request entrada ja validada pelo Bean Validation
   * @param chaveIdempotencia cabecalho {@code Idempotency-Key}, opcional
   * @throws DataLancamentoFuturaException data depois de hoje em Sao Paulo (400)
   */
  public LancamentoResponse criarManual(
      LancamentoManualRequest request, String chaveIdempotencia, String usuarioId) {
    BigDecimal valor = request.valor().setScale(2, RoundingMode.UNNECESSARY);
    Idempotencia envio =
        Idempotencia.de(
            chaveIdempotencia, request.tipo(), valor, request.data(), request.descricao());
    if (request.data().isAfter(LocalDate.now(clock.withZone(FUSO_DA_OFICINA)))) {
      throw new DataLancamentoFuturaException();
    }
    if (envio != null) {
      Optional<Financeiro> anterior =
          financeiroRepository.findByChaveIdempotencia(envio.chave());
      if (anterior.isPresent()) {
        return repetir(anterior.get(), envio, usuarioId);
      }
    }
    Financeiro lancamento;
    try {
      lancamento =
          financeiroRepository.save(
              Financeiro.builder()
                  .tipo(request.tipo())
                  .valor(valor)
                  .dataMovimento(request.data())
                  .descricao(request.descricao())
                  .chaveIdempotencia(envio == null ? null : envio.chave())
                  .hashConteudo(envio == null ? null : envio.hash())
                  .build());
    } catch (DataIntegrityViolationException corrida) {
      if (envio == null) {
        throw corrida;
      }
      Financeiro vencedor =
          financeiroRepository
              .findByChaveIdempotencia(envio.chave())
              .orElseThrow(() -> corrida);
      return repetir(vencedor, envio, usuarioId);
    }
    LOG.info(
        "financeiro.criar lancamentoId={} tipo={} usuarioId={}",
        lancamento.getId(),
        lancamento.getTipo(),
        usuarioId);
    return financeiroMapper.toLancamentoManual(lancamento);
  }

  /** Lancamento e imutavel (ADR-064): a resposta remontada e igual a do envio original. */
  private LancamentoResponse repetir(
      Financeiro original, Idempotencia envio, String usuarioId) {
    envio.conferir(original.getHashConteudo());
    LOG.info(
        "financeiro.criar resultado=repetido lancamentoId={} usuarioId={}",
        original.getId(),
        usuarioId);
    return financeiroMapper.toLancamentoManual(original);
  }

  /**
   * Lancamentos do periodo, com limites inclusivos e tipo opcionais. O log leva so os filtros e a
   * quantidade, nunca nome, descricao ou valor.
   */
  @Transactional(readOnly = true)
  public PaginaResponse<FinanceiroResponse> listar(
      LocalDate dataInicio, LocalDate dataFim, TipoLancamento tipo, int page, int size) {
    validarPagina(page, size);
    validarPeriodo(dataInicio, dataFim);
    Page<LancamentoComOrigem> resultado =
        Paginacao.paginar(
            page,
            size,
            Sort.unsorted(),
            pageable ->
                financeiroRepository.buscarPorPeriodo(dataInicio, dataFim, tipo, pageable));
    LOG.info(
        "financeiro.listar dataInicio={} dataFim={} tipo={} itens={}",
        dataInicio,
        dataFim,
        tipo,
        resultado.getNumberOfElements());
    return PaginaResponse.de(resultado.map(financeiroMapper::toResponse));
  }

  private static void validarPagina(int page, int size) {
    if (page < 0) {
      throw new FiltroInvalidoException(
          "page",
          FiltroInvalidoException.PAGINA_INVALIDA,
          "Parâmetro page inválido: informe um número a partir de 0");
    }
    if (size < 1 || size > TAMANHO_MAXIMO) {
      throw new FiltroInvalidoException(
          "size",
          FiltroInvalidoException.TAMANHO_INVALIDO,
          "Parâmetro size inválido: informe um número de 1 a " + TAMANHO_MAXIMO);
    }
  }

  private static void validarPeriodo(LocalDate dataInicio, LocalDate dataFim) {
    validarAno("dataInicio", dataInicio);
    validarAno("dataFim", dataFim);
    if (dataInicio != null && dataFim != null && dataInicio.isAfter(dataFim)) {
      throw new FiltroInvalidoException(
          "dataInicio",
          FiltroInvalidoException.PERIODO_INVERTIDO,
          "A data inicial não pode ser posterior à data final");
    }
  }

  /** A conversao aceita ano com sinal e mais de 4 digitos, fora do que a coluna DATE guarda. */
  private static void validarAno(String parametro, LocalDate data) {
    if (data != null && (data.getYear() < 1 || data.getYear() > ANO_MAXIMO)) {
      throw new FiltroInvalidoException(
          parametro,
          FiltroInvalidoException.DATA_INVALIDA,
          FiltroInvalidoException.mensagemDeData(parametro));
    }
  }

  /** Detalhe com a origem. O log leva so o id e o status, nunca descricao nem valor. */
  @Transactional(readOnly = true)
  public FinanceiroDetalheResponse detalhar(Long id) {
    Financeiro lancamento =
        financeiroRepository
            .buscarComOrigem(id)
            .orElseThrow(
                () -> {
                  LOG.info("financeiro.detalhar lancamentoId={} status=404", id);
                  return new LancamentoNaoEncontradoException();
                });
    FinanceiroDetalheResponse resposta =
        financeiroMapper.toDetalhe(lancamento, origemDe(lancamento.getPagamento()));
    LOG.info("financeiro.detalhar lancamentoId={} status=200", id);
    return resposta;
  }

  /**
   * Lancamento {@code ENTRADA} de um pagamento, com o mesmo valor e a mesma data. {@code
   * MANDATORY}: fora de uma transacao falha em vez de gravar sozinho.
   */
  @Transactional(propagation = Propagation.MANDATORY)
  public Financeiro registrarEntrada(Pagamento pagamento) {
    return financeiroRepository.save(
        Financeiro.builder()
            .tipo(TipoLancamento.ENTRADA)
            .valor(pagamento.getValor())
            .dataMovimento(pagamento.getData())
            .ordem(pagamento.getParcela().getOrdem())
            .pagamento(pagamento)
            .build());
  }

  /** Id do lancamento de um pagamento ja gravado, para repetir a resposta do recebimento. */
  @Transactional(propagation = Propagation.MANDATORY)
  public Long lancamentoDoPagamento(Long pagamentoId) {
    return financeiroRepository
        .buscarIdPorPagamento(pagamentoId)
        .orElseThrow(() -> new IllegalStateException("Pagamento sem lancamento: " + pagamentoId));
  }

  /** Origem pelo caminho Pagamento, Parcela, OrdemServico; lancamento manual nao tem. */
  private static FinanceiroDetalheResponse.Origem origemDe(Pagamento pagamento) {
    if (pagamento == null) {
      return null;
    }
    Parcela parcela = pagamento.getParcela();
    return new FinanceiroDetalheResponse.Origem(
        pagamento.getId(),
        parcela.getOrdem().getId(),
        new ParcelaOrigemResponse(parcela.getNumero(), parcela.getTotalParcelas()));
  }
}
