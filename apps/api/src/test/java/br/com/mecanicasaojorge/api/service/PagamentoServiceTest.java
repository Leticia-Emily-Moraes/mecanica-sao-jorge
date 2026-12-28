package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import br.com.mecanicasaojorge.api.dto.PagamentoCreateRequest;
import br.com.mecanicasaojorge.api.dto.PagamentoResponse;
import br.com.mecanicasaojorge.api.entity.Financeiro;
import br.com.mecanicasaojorge.api.entity.FormaPagamento;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.Pagamento;
import br.com.mecanicasaojorge.api.entity.Parcela;
import br.com.mecanicasaojorge.api.entity.StatusParcela;
import br.com.mecanicasaojorge.api.exception.ChaveIdempotenciaReutilizadaException;
import br.com.mecanicasaojorge.api.exception.DataPagamentoFuturaException;
import br.com.mecanicasaojorge.api.exception.PagamentoExcedeSaldoException;
import br.com.mecanicasaojorge.api.exception.ParcelaNaoEncontradaException;
import br.com.mecanicasaojorge.api.exception.ParcelaQuitadaException;
import br.com.mecanicasaojorge.api.mapper.PagamentoMapper;
import br.com.mecanicasaojorge.api.repository.PagamentoRepository;
import br.com.mecanicasaojorge.api.repository.ParcelaRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Arrays;
import java.util.Optional;
import java.util.stream.Collectors;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mapstruct.factory.Mappers;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PagamentoServiceTest {

  private static final long PARCELA = 3L;
  private static final String CHAVE = "0e8d2c3e-5b1a-4c2f-9d3e-1a2b3c4d5e6f";

  /** 01:00 UTC do dia 13 ainda e dia 12 em Sao Paulo. */
  private static final Clock RELOGIO =
      Clock.fixed(Instant.parse("2026-11-13T01:00:00Z"), ZoneOffset.UTC);

  private static final LocalDate HOJE = LocalDate.parse("2026-11-12");

  @Mock private ParcelaRepository parcelaRepository;
  @Mock private PagamentoRepository pagamentoRepository;
  @Mock private FinanceiroService financeiroService;

  private PagamentoService service;

  @BeforeEach
  void criarService() {
    service =
        new PagamentoService(
            parcelaRepository,
            pagamentoRepository,
            financeiroService,
            Mappers.getMapper(PagamentoMapper.class),
            RELOGIO);
  }

  @Test
  void shouldReturnPaidStateAndEntryIdWhenInstallmentIsPaidInFull() {
    Parcela parcela = existeParcela("2026-12-20", "0");
    salvar();

    PagamentoResponse resposta = registrar("100", null);

    assertThat(resposta.id()).isEqualTo(7L);
    assertThat(resposta.lancamentoId()).isEqualTo(12L);
    assertThat(resposta.valor()).isEqualTo(valor("100.00"));
    assertThat(resposta.formaPagamento()).isEqualTo(FormaPagamento.PIX);
    assertThat(resposta.parcela().status()).isEqualTo(StatusParcela.PAGO);
    assertThat(resposta.parcela().valorPago()).isEqualTo(valor("100.00"));
    assertThat(resposta.parcela().saldo()).isEqualTo(valor("0.00"));
    ArgumentCaptor<Pagamento> salvo = ArgumentCaptor.forClass(Pagamento.class);
    verify(financeiroService).registrarEntrada(salvo.capture());
    assertThat(salvo.getValue().getParcela()).isSameAs(parcela);
    assertThat(salvo.getValue().getValor()).isEqualTo(valor("100.00"));
  }

  @Test
  void shouldStayPartialWhenPaymentIsLowerThanBalance() {
    existeParcela("2026-12-20", "0");
    salvar();

    PagamentoResponse resposta = registrar("40.00", null);

    assertThat(resposta.parcela().status()).isEqualTo(StatusParcela.PARCIAL);
    assertThat(resposta.parcela().saldo()).isEqualTo(valor("60.00"));
  }

  @Test
  void shouldStayOverdueWhenOverdueInstallmentIsPartiallyPaid() {
    existeParcela("2026-11-11", "0");
    salvar();

    assertThat(registrar("40.00", null).parcela().status()).isEqualTo(StatusParcela.ATRASADO);
  }

  @Test
  void shouldBecomePaidWhenSecondPaymentCoversBalance() {
    existeParcela("2026-12-20", "40.00");
    salvar();

    PagamentoResponse resposta = registrar("60.00", null);

    assertThat(resposta.parcela().status()).isEqualTo(StatusParcela.PAGO);
    assertThat(resposta.parcela().valorPago()).isEqualTo(valor("100.00"));
  }

  @Test
  void shouldRefuseAndSaveNothingWhenPaymentExceedsBalanceByOneCent() {
    existeParcela("2026-12-20", "40.00");

    assertThatThrownBy(() -> registrar("60.01", null))
        .isInstanceOf(PagamentoExcedeSaldoException.class)
        .hasMessage("Valor do pagamento excede o saldo da parcela");

    nadaGravado();
  }

  @Test
  void shouldRefuseAndSaveNothingWhenInstallmentIsAlreadyPaid() {
    existeParcela("2026-12-20", "100.00");

    assertThatThrownBy(() -> registrar("0.01", null))
        .isInstanceOf(ParcelaQuitadaException.class)
        .hasMessage("Parcela já está quitada");

    nadaGravado();
  }

  @Test
  void shouldRefuseWhenInstallmentDoesNotExist() {
    when(parcelaRepository.buscarParaAtualizar(PARCELA)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> registrar("10.00", null))
        .isInstanceOf(ParcelaNaoEncontradaException.class)
        .hasMessage("Parcela não encontrada");

    nadaGravado();
  }

  @Test
  void shouldRefuseBeforeAnyQueryWhenDateIsAfterTodayInSaoPaulo() {
    assertThatThrownBy(() -> registrar("10.00", HOJE.plusDays(1)))
        .isInstanceOf(DataPagamentoFuturaException.class)
        .hasMessage("Data do pagamento não pode ser futura");

    verifyNoInteractions(parcelaRepository, pagamentoRepository, financeiroService);
  }

  @Test
  void shouldUseSaoPauloTodayWhenDateIsAbsent() {
    existeParcela("2026-12-20", "0");
    salvar();

    assertThat(registrar("10.00", null).data()).isEqualTo(HOJE);
  }

  @Test
  void shouldKeepInformedDateWhenItIsInThePast() {
    existeParcela("2026-12-20", "0");
    salvar();

    LocalDate passada = LocalDate.parse("2026-01-02");

    assertThat(registrar("10.00", passada).data()).isEqualTo(passada);
  }

  @Test
  void shouldLockInstallmentBeforeSummingPayments() {
    existeParcela("2026-12-20", "0");
    salvar();

    registrar("10.00", null);

    InOrder ordem = inOrder(parcelaRepository, pagamentoRepository, financeiroService);
    ordem.verify(parcelaRepository).buscarParaAtualizar(PARCELA);
    ordem.verify(pagamentoRepository).somarPorParcela(PARCELA);
    ordem.verify(pagamentoRepository).save(any(Pagamento.class));
    ordem.verify(financeiroService).registrarEntrada(any(Pagamento.class));
  }

  @ParameterizedTest
  @EnumSource(FormaPagamento.class)
  void shouldSaveMethodAsSentWhenItBelongsToTheEnum(FormaPagamento forma) {
    existeParcela("2026-12-20", "0");
    salvar();

    PagamentoResponse resposta =
        service.registrar(
            PARCELA, new PagamentoCreateRequest(valor("10.00"), forma.name(), null), null, "3");

    assertThat(resposta.formaPagamento()).isEqualTo(forma);
  }

  @Test
  void shouldAcceptInTheRequestExactlyTheEnumValues() {
    assertThat(PagamentoCreateRequest.FORMAS_ACEITAS)
        .isEqualTo(
            Arrays.stream(FormaPagamento.values())
                .map(Enum::name)
                .collect(Collectors.joining("|")));
  }

  private PagamentoResponse registrar(String valor, LocalDate data) {
    return service.registrar(
        PARCELA, new PagamentoCreateRequest(new BigDecimal(valor), "PIX", data), null, "3");
  }

  @Test
  void shouldSaveKeyHashAndRespondedStatusWhenHeaderIsSent() {
    existeParcela("2026-12-20", "0");
    salvar();

    registrarComChave("40.00");

    Pagamento salvo = pagamentoSalvo();
    assertThat(salvo.getChaveIdempotencia()).isEqualTo(CHAVE);
    assertThat(salvo.getHashConteudo()).hasSize(64);
    assertThat(salvo.getStatusResposta()).isEqualTo(StatusParcela.PARCIAL);
  }

  @Test
  void shouldRepeatOriginalResponseWithoutSavingWhenKeyWasAlreadyUsed() {
    existeParcela("2026-12-20", "0");
    salvar();
    PagamentoResponse primeira = registrarComChave("100.00");
    Pagamento original = pagamentoSalvo();
    when(pagamentoRepository.findByChaveIdempotencia(CHAVE)).thenReturn(Optional.of(original));
    when(pagamentoRepository.somarPorParcelaAte(PARCELA, 7L)).thenReturn(valor("100.00"));
    when(financeiroService.lancamentoDoPagamento(7L)).thenReturn(12L);

    PagamentoResponse segunda = registrarComChave("100");

    assertThat(segunda).isEqualTo(primeira);
    verify(pagamentoRepository).save(any(Pagamento.class));
    verify(financeiroService).registrarEntrada(any(Pagamento.class));
  }

  @Test
  void shouldRefuseWhenKeyIsReusedWithAnotherAmount() {
    existeParcela("2026-12-20", "0");
    salvar();
    registrarComChave("40.00");
    Pagamento original = pagamentoSalvo();
    when(pagamentoRepository.findByChaveIdempotencia(CHAVE)).thenReturn(Optional.of(original));

    assertThatThrownBy(() -> registrarComChave("41.00"))
        .isInstanceOf(ChaveIdempotenciaReutilizadaException.class);

    verify(pagamentoRepository).save(any(Pagamento.class));
  }

  private PagamentoResponse registrarComChave(String valor) {
    return service.registrar(
        PARCELA, new PagamentoCreateRequest(new BigDecimal(valor), "PIX", null), CHAVE, "3");
  }

  private Pagamento pagamentoSalvo() {
    ArgumentCaptor<Pagamento> salvo = ArgumentCaptor.forClass(Pagamento.class);
    verify(pagamentoRepository).save(salvo.capture());
    return salvo.getValue();
  }

  private Parcela existeParcela(String vencimento, String pago) {
    Parcela parcela =
        Parcela.builder()
            .id(PARCELA)
            .ordem(OrdemServico.builder().id(7L).build())
            .valorPrevisto(valor("100.00"))
            .dataVencimento(LocalDate.parse(vencimento))
            .build();
    when(parcelaRepository.buscarParaAtualizar(PARCELA)).thenReturn(Optional.of(parcela));
    when(pagamentoRepository.somarPorParcela(PARCELA)).thenReturn(new BigDecimal(pago));
    return parcela;
  }

  private void salvar() {
    when(pagamentoRepository.save(any(Pagamento.class)))
        .thenAnswer(
            chamada -> {
              Pagamento pagamento = chamada.getArgument(0);
              pagamento.setId(7L);
              return pagamento;
            });
    when(financeiroService.registrarEntrada(any(Pagamento.class)))
        .thenReturn(Financeiro.builder().id(12L).build());
  }

  private void nadaGravado() {
    verify(pagamentoRepository, never()).save(any(Pagamento.class));
    verifyNoInteractions(financeiroService);
  }

  private static BigDecimal valor(String texto) {
    return new BigDecimal(texto);
  }
}
