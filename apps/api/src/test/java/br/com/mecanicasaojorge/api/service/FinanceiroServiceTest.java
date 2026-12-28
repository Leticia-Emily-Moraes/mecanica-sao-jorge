package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import br.com.mecanicasaojorge.api.dto.FinanceiroDetalheResponse;
import br.com.mecanicasaojorge.api.dto.ParcelaOrigemResponse;
import br.com.mecanicasaojorge.api.entity.Financeiro;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.Pagamento;
import br.com.mecanicasaojorge.api.entity.Parcela;
import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import br.com.mecanicasaojorge.api.exception.LancamentoNaoEncontradoException;
import br.com.mecanicasaojorge.api.mapper.FinanceiroMapperImpl;
import br.com.mecanicasaojorge.api.repository.FinanceiroRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class FinanceiroServiceTest {

  @Mock private FinanceiroRepository financeiroRepository;

  private FinanceiroService service;

  @BeforeEach
  void preparar() {
    service = new FinanceiroService(financeiroRepository, new FinanceiroMapperImpl());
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
