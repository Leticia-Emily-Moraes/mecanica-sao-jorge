package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import br.com.mecanicasaojorge.api.dto.FinanceiroDetalheResponse;
import br.com.mecanicasaojorge.api.dto.LancamentoManualRequest;
import br.com.mecanicasaojorge.api.dto.LancamentoResponse;
import br.com.mecanicasaojorge.api.dto.ParcelaOrigemResponse;
import br.com.mecanicasaojorge.api.entity.Financeiro;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.Pagamento;
import br.com.mecanicasaojorge.api.entity.Parcela;
import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import br.com.mecanicasaojorge.api.exception.ChaveIdempotenciaInvalidaException;
import br.com.mecanicasaojorge.api.exception.ChaveIdempotenciaReutilizadaException;
import br.com.mecanicasaojorge.api.exception.DataLancamentoFuturaException;
import br.com.mecanicasaojorge.api.exception.LancamentoNaoEncontradoException;
import br.com.mecanicasaojorge.api.mapper.FinanceiroMapperImpl;
import br.com.mecanicasaojorge.api.repository.FinanceiroRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Locale;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

@ExtendWith(MockitoExtension.class)
class FinanceiroServiceTest {

  /** 01:00 UTC do dia 13 ainda e dia 12 em Sao Paulo. */
  private static final Clock RELOGIO =
      Clock.fixed(Instant.parse("2026-11-13T01:00:00Z"), ZoneOffset.UTC);

  private static final LocalDate HOJE = LocalDate.parse("2026-11-12");
  private static final String CHAVE = "0e8d2c3e-5b1a-4c2f-9d3e-1a2b3c4d5e6f";

  @Mock private FinanceiroRepository financeiroRepository;

  private FinanceiroService service;

  @BeforeEach
  void preparar() {
    service = new FinanceiroService(financeiroRepository, new FinanceiroMapperImpl(), RELOGIO);
  }

  @Test
  void shouldSaveManualEntryWithoutOriginWhenHeaderIsAbsent() {
    salvar();

    LancamentoResponse resposta = criar("10.5", HOJE, null);

    ArgumentCaptor<Financeiro> salvo = ArgumentCaptor.forClass(Financeiro.class);
    verify(financeiroRepository).save(salvo.capture());
    assertThat(salvo.getValue().getOrdem()).isNull();
    assertThat(salvo.getValue().getPagamento()).isNull();
    assertThat(salvo.getValue().getChaveIdempotencia()).isNull();
    assertThat(resposta)
        .isEqualTo(
            new LancamentoResponse(
                9L,
                TipoLancamento.SAIDA,
                new BigDecimal("10.50"),
                "Aluguel ficticio",
                HOJE,
                null,
                null));
    verify(financeiroRepository, never()).findByChaveIdempotencia(any());
  }

  @Test
  void shouldRejectManualEntryWhenDateIsAfterTodayInSaoPaulo() {
    assertThatThrownBy(() -> criar("10.00", HOJE.plusDays(1), null))
        .isInstanceOf(DataLancamentoFuturaException.class)
        .hasMessage("A data não pode ser futura");

    verifyNoInteractions(financeiroRepository);
  }

  @ParameterizedTest
  @ValueSource(strings = {"", "abc", "0e8d2c3e-5b1a-4c2f-9d3e-1a2b3c4d5e6", "' OR 1=1--"})
  void shouldRejectKeyWhenItIsNotAnUuid(String chave) {
    assertThatThrownBy(() -> criar("10.00", HOJE, chave))
        .isInstanceOf(ChaveIdempotenciaInvalidaException.class)
        .hasMessage("O cabeçalho Idempotency-Key deve ser um UUID");

    verifyNoInteractions(financeiroRepository);
  }

  @Test
  void shouldReturnOriginalWhenSameKeyAndContentAreSentAgain() {
    Financeiro original = primeiroEnvio("10.00");
    when(financeiroRepository.findByChaveIdempotencia(CHAVE)).thenReturn(Optional.of(original));

    LancamentoResponse resposta = criar("10", HOJE, CHAVE.toUpperCase(Locale.ROOT));

    assertThat(resposta.id()).isEqualTo(9L);
    verify(financeiroRepository).save(any(Financeiro.class));
  }

  @Test
  void shouldRefuseWhenSameKeyComesWithAnotherContent() {
    Financeiro original = primeiroEnvio("10.00");
    when(financeiroRepository.findByChaveIdempotencia(CHAVE)).thenReturn(Optional.of(original));

    assertThatThrownBy(() -> criar("10.01", HOJE, CHAVE))
        .isInstanceOf(ChaveIdempotenciaReutilizadaException.class);

    verify(financeiroRepository).save(any(Financeiro.class));
  }

  @Test
  void shouldReturnWinnerWhenAnotherRequestSavesTheSameKeyFirst() {
    Financeiro vencedor = primeiroEnvio("10.00");
    when(financeiroRepository.findByChaveIdempotencia(CHAVE))
        .thenReturn(Optional.empty())
        .thenReturn(Optional.of(vencedor));
    when(financeiroRepository.save(any(Financeiro.class)))
        .thenThrow(new DataIntegrityViolationException("duplicada"));

    assertThat(criar("10.00", HOJE, CHAVE).id()).isEqualTo(9L);
  }

  /** Grava com a chave e devolve a entidade, como ficaria no banco. */
  private Financeiro primeiroEnvio(String valor) {
    salvar();
    when(financeiroRepository.findByChaveIdempotencia(CHAVE)).thenReturn(Optional.empty());
    criar(valor, HOJE, CHAVE);
    ArgumentCaptor<Financeiro> salvo = ArgumentCaptor.forClass(Financeiro.class);
    verify(financeiroRepository).save(salvo.capture());
    return salvo.getValue();
  }

  private void salvar() {
    when(financeiroRepository.save(any(Financeiro.class)))
        .thenAnswer(
            chamada -> {
              Financeiro salvo = chamada.getArgument(0);
              salvo.setId(9L);
              return salvo;
            });
  }

  private LancamentoResponse criar(String valor, LocalDate data, String chave) {
    return service.criarManual(
        new LancamentoManualRequest(
            TipoLancamento.SAIDA, new BigDecimal(valor), "Aluguel ficticio", data),
        chave,
        "3");
  }

  @Test
  void shouldCopyPaymentIntoIncomeEntryWhenRegistering() {
    OrdemServico ordem = OrdemServico.builder().id(7L).build();
    Pagamento pagamento =
        Pagamento.builder()
            .id(5L)
            .parcela(Parcela.builder().ordem(ordem).build())
            .valor(new BigDecimal("40.00"))
            .data(LocalDate.parse("2026-11-12"))
            .build();
    when(financeiroRepository.save(any(Financeiro.class)))
        .thenAnswer(chamada -> chamada.getArgument(0));

    Financeiro lancamento = service.registrarEntrada(pagamento);

    assertThat(lancamento.getTipo()).isEqualTo(TipoLancamento.ENTRADA);
    assertThat(lancamento.getValor()).isEqualByComparingTo("40.00");
    assertThat(lancamento.getDataMovimento()).isEqualTo(pagamento.getData());
    assertThat(lancamento.getOrdem()).isSameAs(ordem);
    assertThat(lancamento.getPagamento()).isSameAs(pagamento);
  }

  @Test
  void shouldDeriveOriginFromInstallmentWhenEntryComesFromPayment() {
    Parcela parcela =
        Parcela.builder()
            .numero(2)
            .totalParcelas(3)
            .ordem(OrdemServico.builder().id(12L).build())
            .build();
    Pagamento pagamento = Pagamento.builder().id(7L).parcela(parcela).build();
    // A OS gravada no lancamento difere de proposito: a origem vem do caminho do pagamento.
    Financeiro lancamento = lancamento(TipoLancamento.ENTRADA, null);
    lancamento.setPagamento(pagamento);
    lancamento.setOrdem(OrdemServico.builder().id(99L).build());
    when(financeiroRepository.buscarComOrigem(1L)).thenReturn(Optional.of(lancamento));

    FinanceiroDetalheResponse resposta = service.detalhar(1L);

    assertThat(resposta.origem())
        .isEqualTo(
            new FinanceiroDetalheResponse.Origem(7L, 12L, new ParcelaOrigemResponse(2, 3)));
    assertThat(resposta.tipo()).isEqualTo(TipoLancamento.ENTRADA);
    assertThat(resposta.valor()).isEqualByComparingTo("1500.50");
    assertThat(resposta.data()).isEqualTo(LocalDate.of(2026, 11, 5));
    assertThat(resposta.descricao()).isNull();
  }

  @Test
  void shouldReturnNullOriginWhenEntryIsManual() {
    Financeiro lancamento = lancamento(TipoLancamento.SAIDA, "Aluguel ficticio");
    when(financeiroRepository.buscarComOrigem(1L)).thenReturn(Optional.of(lancamento));

    FinanceiroDetalheResponse resposta = service.detalhar(1L);

    assertThat(resposta.origem()).isNull();
    assertThat(resposta.id()).isEqualTo(1L);
    assertThat(resposta.descricao()).isEqualTo("Aluguel ficticio");
    assertThat(resposta.toString()).doesNotContain("Aluguel", "1500");
  }

  @Test
  void shouldThrowNotFoundWhenEntryDoesNotExist() {
    when(financeiroRepository.buscarComOrigem(2L)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service.detalhar(2L))
        .isInstanceOf(LancamentoNaoEncontradoException.class)
        .hasMessage("Lançamento não encontrado");
  }

  private static Financeiro lancamento(TipoLancamento tipo, String descricao) {
    return Financeiro.builder()
        .id(1L)
        .tipo(tipo)
        .valor(new BigDecimal("1500.50"))
        .dataMovimento(LocalDate.of(2026, 11, 5))
        .descricao(descricao)
        .build();
  }
}
