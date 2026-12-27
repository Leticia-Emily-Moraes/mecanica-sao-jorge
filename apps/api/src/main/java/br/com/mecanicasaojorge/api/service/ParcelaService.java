package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.dto.ParcelaListResponse;
import br.com.mecanicasaojorge.api.dto.ParcelaResumoResponse;
import br.com.mecanicasaojorge.api.entity.StatusParcela;
import br.com.mecanicasaojorge.api.mapper.ParcelaMapper;
import br.com.mecanicasaojorge.api.repository.ParcelaRepository;
import br.com.mecanicasaojorge.api.repository.ParcelaSaldo;
import br.com.mecanicasaojorge.api.repository.ParcelaSomas;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.EnumSet;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Leitura de parcelas com status calculado em runtime. Nao grava nada. */
@Service
public class ParcelaService {

  private static final Logger LOG = LoggerFactory.getLogger(ParcelaService.class);
  private static final ZoneId FUSO_DA_OFICINA = ZoneId.of("America/Sao_Paulo");
  private static final int TAMANHO_MAXIMO = 100;
  private static final Set<StatusParcela> EM_ABERTO =
      EnumSet.complementOf(EnumSet.of(StatusParcela.PAGO));

  private final ParcelaRepository parcelaRepository;
  private final ParcelaMapper parcelaMapper;
  private final Clock clock;

  public ParcelaService(
      ParcelaRepository parcelaRepository, ParcelaMapper parcelaMapper, Clock clock) {
    this.parcelaRepository = parcelaRepository;
    this.parcelaMapper = parcelaMapper;
    this.clock = clock;
  }

  /**
   * Lista por vencimento crescente e id. Os limites minimos de {@code page} e {@code size} sao
   * validados no controller; {@code size} acima do teto e reduzido a 100.
   *
   * @param status filtro exato; {@code null} lista so as em aberto
   * @param usuarioId identificador de quem listou, so para rastreio no log
   */
  @Transactional(readOnly = true)
  public PaginaResponse<ParcelaListResponse> listar(
      StatusParcela status, int page, int size, String usuarioId) {
    LocalDate hoje = hoje();
    var codigos = CalculoStatusParcela.codigosDe(status == null ? EM_ABERTO : EnumSet.of(status));
    Page<ParcelaSaldo> resultado =
        Paginacao.paginar(
            page,
            Math.min(size, TAMANHO_MAXIMO),
            Sort.unsorted(),
            pageable -> parcelaRepository.buscarPorSituacao(hoje, codigos, pageable));

    LOG.info(
        "parcelas.listar status={} page={} size={} total={} ids={} usuarioId={}",
        status,
        page,
        resultado.getSize(),
        resultado.getTotalElements(),
        resultado.map(ParcelaSaldo::id).getContent(),
        usuarioId);
    return PaginaResponse.de(resultado.map(parcela -> paraResposta(parcela, hoje)));
  }

  /**
   * Totais das parcelas em aberto, numa unica consulta agregada sobre o mesmo recorte da lista
   * padrao.
   *
   * @param usuarioId identificador de quem consultou, so para rastreio no log
   */
  @Transactional(readOnly = true)
  public ParcelaResumoResponse resumir(String usuarioId) {
    ParcelaSomas somas =
        parcelaRepository.somarPorSituacao(
            hoje(),
            CalculoStatusParcela.codigosDe(EM_ABERTO),
            CalculoStatusParcela.codigosDe(EnumSet.of(StatusParcela.ATRASADO)));

    LOG.info("parcelas.resumir quantidade={} usuarioId={}", somas.quantidade(), usuarioId);
    return new ParcelaResumoResponse(
        emReais(CalculoStatusParcela.saldo(somas.previsto(), somas.pago())),
        emReais(CalculoStatusParcela.saldo(somas.previstoEmAtraso(), somas.pagoEmAtraso())),
        somas.quantidade());
  }

  private LocalDate hoje() {
    return LocalDate.now(clock.withZone(FUSO_DA_OFICINA));
  }

  private ParcelaListResponse paraResposta(ParcelaSaldo parcela, LocalDate hoje) {
    BigDecimal previsto = emReais(parcela.valorPrevisto());
    BigDecimal pago = emReais(parcela.valorPago());
    return parcelaMapper.toListResponse(
        parcela,
        previsto,
        pago,
        emReais(CalculoStatusParcela.saldo(previsto, pago)),
        CalculoStatusParcela.calcular(previsto, pago, parcela.vencimento(), hoje));
  }

  private static BigDecimal emReais(BigDecimal valor) {
    return valor.setScale(2, RoundingMode.UNNECESSARY);
  }
}
