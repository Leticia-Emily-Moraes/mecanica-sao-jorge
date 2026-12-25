package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.mecanicasaojorge.api.dto.ParcelaListResponse;
import br.com.mecanicasaojorge.api.entity.StatusParcela;
import br.com.mecanicasaojorge.api.mapper.ParcelaMapper;
import br.com.mecanicasaojorge.api.repository.ParcelaRepository;
import br.com.mecanicasaojorge.api.repository.ParcelaSaldo;
import br.com.mecanicasaojorge.api.repository.ParcelaSomas;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.mapstruct.factory.Mappers;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

class ParcelaServiceTest {

  /** 02:00 UTC do dia 13 ainda e dia 12 em Sao Paulo. */
  private static final Clock RELOGIO =
      Clock.fixed(Instant.parse("2026-11-13T02:00:00Z"), ZoneOffset.UTC);

  private static final LocalDate HOJE = LocalDate.of(2026, 11, 12);

  private final ParcelaRepository repository = mock(ParcelaRepository.class);
  private final ParcelaService service =
      new ParcelaService(repository, Mappers.getMapper(ParcelaMapper.class), RELOGIO);

  private void devolver(ParcelaSaldo... parcelas) {
    when(repository.buscarPorSituacao(any(), any(), any()))
        .thenReturn(new PageImpl<>(List.of(parcelas)));
  }

  private static ParcelaSaldo parcela(String previsto, String pago) {
    return new ParcelaSaldo(
        1L, 2L, "Maria Ficticia", 1, 3, HOJE, new BigDecimal(previsto), new BigDecimal(pago));
  }

  @Test
  void shouldUseSaoPauloDateWhenUtcIsAlreadyTheNextDay() {
    devolver(parcela("300.00", "0"));

    var item = service.listar(null, 0, 20, "3").itens().get(0);

    assertThat(item.status()).isEqualTo(StatusParcela.PENDENTE);
    verify(repository).buscarPorSituacao(eq(HOJE), eq(List.of(0, 1, 2, 3)), any());
  }

  @Test
  void shouldReturnZeroBalanceWithScaleTwoWhenPaidAboveExpected() {
    devolver(parcela("300.00", "310"));

    ParcelaListResponse item = service.listar(StatusParcela.PAGO, 0, 20, "3").itens().get(0);

    assertThat(item.saldo()).isEqualTo(new BigDecimal("0.00"));
    assertThat(item.valorPago()).isEqualTo(new BigDecimal("310.00"));
    assertThat(item.status()).isEqualTo(StatusParcela.PAGO);
  }

  @Test
  void shouldCapPageSizeWhenSizeIsAboveOneHundred() {
    devolver();
    ArgumentCaptor<Pageable> pageable = ArgumentCaptor.forClass(Pageable.class);

    service.listar(null, 0, 500, "3");

    verify(repository).buscarPorSituacao(any(), any(), pageable.capture());
    assertThat(pageable.getValue().getPageSize()).isEqualTo(100);
  }

  @Test
  void shouldReturnEmptyListWhenThereIsNoInstallment() {
    devolver();

    var pagina = service.listar(null, 0, 20, "3");

    assertThat(pagina.itens()).isEmpty();
    assertThat(pagina.totalItens()).isZero();
  }

  private void somar(String previsto, String pago, String previstoAtraso, String pagoAtraso) {
    when(repository.somarPorSituacao(any(), any(), any()))
        .thenReturn(
            new ParcelaSomas(
                2,
                new BigDecimal(previsto),
                new BigDecimal(pago),
                new BigDecimal(previstoAtraso),
                new BigDecimal(pagoAtraso)));
  }

  @Test
  void shouldSubtractPaymentsWithScaleTwoWhenSummarizing() {
    somar("500", "100", "200.5", "0");

    var resumo = service.resumir("3");

    assertThat(resumo.totalAReceber()).isEqualTo(new BigDecimal("400.00"));
    assertThat(resumo.totalEmAtraso()).isEqualTo(new BigDecimal("200.50"));
    assertThat(resumo.quantidadeEmAberto()).isEqualTo(2);
  }

  @Test
  void shouldReturnZerosWithScaleTwoWhenThereIsNothingToSum() {
    somar("0", "0", "0", "0");

    var resumo = service.resumir("3");

    assertThat(resumo.totalAReceber()).isEqualTo(new BigDecimal("0.00"));
    assertThat(resumo.totalEmAtraso()).isEqualTo(new BigDecimal("0.00"));
  }

  @Test
  void shouldAskForOpenAndOverdueCodesWithSaoPauloDateWhenSummarizing() {
    somar("0", "0", "0", "0");

    service.resumir("3");

    verify(repository).somarPorSituacao(HOJE, List.of(0, 1, 2, 3), List.of(2, 3));
  }

  @Test
  void shouldTurnTheDayWhenItIsMidnightInSaoPaulo() {
    somar("0", "0", "0", "0");
    var meiaNoite = Clock.fixed(Instant.parse("2026-11-13T03:00:00Z"), ZoneOffset.UTC);

    new ParcelaService(repository, Mappers.getMapper(ParcelaMapper.class), meiaNoite).resumir("3");

    verify(repository).somarPorSituacao(HOJE.plusDays(1), List.of(0, 1, 2, 3), List.of(2, 3));
  }
}
