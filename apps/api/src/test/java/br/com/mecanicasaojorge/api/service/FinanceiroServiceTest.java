package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import br.com.mecanicasaojorge.api.entity.Financeiro;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.Pagamento;
import br.com.mecanicasaojorge.api.entity.Parcela;
import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import br.com.mecanicasaojorge.api.repository.FinanceiroRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class FinanceiroServiceTest {

  @Mock private FinanceiroRepository financeiroRepository;
  @InjectMocks private FinanceiroService service;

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
}
