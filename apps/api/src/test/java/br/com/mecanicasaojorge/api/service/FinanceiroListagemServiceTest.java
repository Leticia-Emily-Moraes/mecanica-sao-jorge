package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import br.com.mecanicasaojorge.api.dto.FinanceiroResponse;
import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.dto.ParcelaOrigemResponse;
import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import br.com.mecanicasaojorge.api.exception.CodigoErro;
import br.com.mecanicasaojorge.api.exception.FiltroInvalidoException;
import br.com.mecanicasaojorge.api.mapper.FinanceiroMapperImpl;
import br.com.mecanicasaojorge.api.repository.FinanceiroRepository;
import br.com.mecanicasaojorge.api.repository.LancamentoComOrigem;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

@ExtendWith(MockitoExtension.class)
class FinanceiroListagemServiceTest {

  private static final LocalDate DIA = LocalDate.of(2026, 11, 12);

  @Mock private FinanceiroRepository financeiroRepository;

  private FinanceiroService service;

  @BeforeEach
  void preparar() {
    service =
        new FinanceiroService(
            financeiroRepository, new FinanceiroMapperImpl(), Clock.systemUTC());
  }

  @Test
  void shouldMapEveryFieldWhenEntryHasPaymentOrigin() {
    var lancamento =
        new LancamentoComOrigem(
            41L,
            TipoLancamento.ENTRADA,
            new BigDecimal("1250.50"),
            DIA,
            "descricao",
            7L,
            12L,
            3L,
            "Maria Souza",
            2,
            3);
    when(financeiroRepository.buscarPorPeriodo(isNull(), isNull(), isNull(), any()))
        .thenReturn(new PageImpl<>(List.of(lancamento), PageRequest.of(0, 20), 1));

    PaginaResponse<FinanceiroResponse> pagina = service.listar(null, null, null, 0, 20);

    assertThat(pagina.itens())
        .containsExactly(
            new FinanceiroResponse(
                41L,
                TipoLancamento.ENTRADA,
                new BigDecimal("1250.50"),
                DIA,
                "descricao",
                7L,
                12L,
                3L,
                "Maria Souza",
                new ParcelaOrigemResponse(2, 3)));
    assertThat(pagina.totalItens()).isEqualTo(1);
    assertThat(pagina.totalPaginas()).isEqualTo(1);
  }

  @Test
  void shouldPassPeriodAndPageWhenBothLimitsAreTheSameDay() {
    var paginacao = ArgumentCaptor.forClass(Pageable.class);
    when(financeiroRepository.buscarPorPeriodo(eq(DIA), eq(DIA), isNull(), any()))
        .thenReturn(new PageImpl<>(List.of(), PageRequest.of(2, 100), 0));

    service.listar(DIA, DIA, null, 2, 100);

    verify(financeiroRepository)
        .buscarPorPeriodo(eq(DIA), eq(DIA), isNull(), paginacao.capture());
    assertThat(paginacao.getValue()).isEqualTo(PageRequest.of(2, 100));
  }

  @Test
  void shouldPassTypeToTheQueryWhenItIsInformed() {
    when(financeiroRepository.buscarPorPeriodo(
            isNull(), isNull(), eq(TipoLancamento.SAIDA), any()))
        .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 20), 0));

    assertThat(service.listar(null, null, TipoLancamento.SAIDA, 0, 20).itens()).isEmpty();
  }

  @Test
  void shouldRejectPeriodWhenStartIsAfterEnd() {
    assertThatThrownBy(() -> service.listar(DIA.plusDays(1), DIA, null, 0, 20))
        .isInstanceOfSatisfying(
            FiltroInvalidoException.class,
            erro -> {
              assertThat(erro.getCodigo()).isEqualTo(CodigoErro.PARAMETRO_INVALIDO);
              assertThat(erro.getMessage())
                  .isEqualTo("A data inicial não pode ser posterior à data final");
              assertThat(erro.getErro().chave()).isEqualTo("financeiro.filtro.periodo.invertido");
            });
    verifyNoInteractions(financeiroRepository);
  }

  @ParameterizedTest
  @CsvSource({"-1, 20, page", "0, 0, size", "0, 101, size", "0, -5, size"})
  void shouldRejectPaginationWhenOutOfRange(int page, int size, String parametro) {
    assertThatThrownBy(() -> service.listar(null, null, null, page, size))
        .isInstanceOfSatisfying(
            FiltroInvalidoException.class,
            erro -> assertThat(erro.getErro().campo()).isEqualTo(parametro));
    verifyNoInteractions(financeiroRepository);
  }

  @ParameterizedTest
  @CsvSource({"+10000-01-01", "0000-01-01", "-2026-01-01"})
  void shouldRejectDateWhenYearIsOutOfColumnRange(LocalDate data) {
    assertThatThrownBy(() -> service.listar(null, data, null, 0, 20))
        .isInstanceOf(FiltroInvalidoException.class)
        .hasMessage("Parâmetro dataFim inválido: use o formato yyyy-MM-dd");
    verifyNoInteractions(financeiroRepository);
  }
}
