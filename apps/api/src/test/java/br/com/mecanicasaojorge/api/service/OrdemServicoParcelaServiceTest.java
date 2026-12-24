package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.mecanicasaojorge.api.dto.GerarParcelasRequest;
import br.com.mecanicasaojorge.api.dto.ParcelaResponse;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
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
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mapstruct.factory.Mappers;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@ExtendWith(MockitoExtension.class)
class OrdemServicoParcelaServiceTest {

  private static final long OS = 7L;

  @Mock private OrdemServicoRepository ordemServicoRepository;
  @Mock private ParcelaRepository parcelaRepository;

  @BeforeEach
  void abrirSincronizacao() {
    TransactionSynchronizationManager.initSynchronization();
  }

  @AfterEach
  void fecharSincronizacao() {
    TransactionSynchronizationManager.clearSynchronization();
  }

  @Test
  void shouldPutCentsOnLastWhenTotalDoesNotDivide() {
    existeOs(StatusOS.FINALIZADA, "100.00");
    salvar();

    List<ParcelaResponse> parcelas = emMensal("2026-11-05T15:00:00Z", 3, 10);

    assertThat(parcelas)
        .extracting(ParcelaResponse::valorPrevisto)
        .containsExactly(valor("33.33"), valor("33.33"), valor("33.34"));
    assertThat(parcelas).extracting(ParcelaResponse::numero).containsExactly(1, 2, 3);
    assertThat(parcelas).extracting(ParcelaResponse::totalParcelas).containsOnly(3);
  }

  @Test
  void shouldStartInGenerationMonthWhenDayHasNotPassed() {
    existeOs(StatusOS.FINALIZADA, "300.00");
    salvar();

    assertThat(vencimentos(emMensal("2026-11-05T15:00:00Z", 3, 10)))
        .containsExactly(data("2026-11-10"), data("2026-12-10"), data("2027-01-10"));
  }

  @Test
  void shouldStartNextMonthWhenDayHasPassed() {
    existeOs(StatusOS.FINALIZADA, "300.00");
    salvar();

    assertThat(vencimentos(emMensal("2026-11-20T15:00:00Z", 3, 5)))
        .containsExactly(data("2026-12-05"), data("2027-01-05"), data("2027-02-05"));
  }

  @Test
  void shouldStartTodayWhenDueDayIsToday() {
    existeOs(StatusOS.FINALIZADA, "300.00");
    salvar();

    assertThat(vencimentos(emMensal("2026-11-20T15:00:00Z", 2, 20)))
        .containsExactly(data("2026-11-20"), data("2026-12-20"));
  }

  @Test
  void shouldClampToMonthEndWithoutChainingWhenMonthIsShort() {
    existeOs(StatusOS.FINALIZADA, "300.00");
    salvar();

    assertThat(vencimentos(emMensal("2027-01-10T15:00:00Z", 3, 31)))
        .containsExactly(data("2027-01-31"), data("2027-02-28"), data("2027-03-31"));
  }

  @Test
  void shouldUseSaoPauloDateWhenUtcIsAlreadyNextDay() {
    existeOs(StatusOS.FINALIZADA, "300.00");
    salvar();

    // 2026-12-01T01:00Z ainda e 30/11 as 22h em Sao Paulo.
    assertThat(vencimentos(emMensal("2026-12-01T01:00:00Z", 1, 30)))
        .containsExactly(data("2026-11-30"));
  }

  @Test
  void shouldDueFirstSevenDaysLaterWhenWeekly() {
    existeOs(StatusOS.FINALIZADA, "100.00");
    salvar();

    assertThat(vencimentos(emSemanal("2026-11-05T15:00:00Z", 3)))
        .containsExactly(data("2026-11-12"), data("2026-11-19"), data("2026-11-26"));
  }

  @Test
  void shouldGenerateFromTodayWhenOrderIsDelivered() {
    OrdemServico ordem = existeOs(StatusOS.ENTREGUE, "200.00");
    salvar();

    List<ParcelaResponse> parcelas = emSemanal("2026-11-12T15:00:00Z", 2);

    assertThat(vencimentos(parcelas)).containsExactly(data("2026-11-19"), data("2026-11-26"));
    assertThat(parcelas)
        .extracting(ParcelaResponse::valorPrevisto)
        .containsExactly(valor("100.00"), valor("100.00"));
    assertThat(ordem.getStatus()).isEqualTo(StatusOS.ENTREGUE);
  }

  @ParameterizedTest
  @EnumSource(
      value = StatusOS.class,
      names = {"FINALIZADA", "ENTREGUE"},
      mode = EnumSource.Mode.EXCLUDE)
  void shouldRefuseWhenStatusIsNotFinishedOrDelivered(StatusOS status) {
    existeOs(status, "100.00");

    assertThatThrownBy(() -> emSemanal("2026-11-05T15:00:00Z", 1))
        .isInstanceOf(ParcelasStatusInvalidoException.class)
        .hasMessage("A OS precisa estar FINALIZADA ou ENTREGUE para gerar parcelas");
    verify(parcelaRepository, never()).saveAll(anyList());
  }

  @Test
  void shouldRefuseWhenInstallmentsAlreadyExist() {
    existeOs(StatusOS.FINALIZADA, "100.00");
    when(parcelaRepository.existsByOrdemId(OS)).thenReturn(true);

    assertThatThrownBy(() -> emSemanal("2026-11-05T15:00:00Z", 1))
        .isInstanceOf(ParcelasJaGeradasException.class)
        .hasMessage("Parcelas já geradas para esta OS");
    verify(parcelaRepository, never()).saveAll(anyList());
  }

  @Test
  void shouldRefuseWhenTotalIsZero() {
    existeOs(StatusOS.FINALIZADA, "0.00");

    assertThatThrownBy(() -> emSemanal("2026-11-05T15:00:00Z", 1))
        .isInstanceOf(ParcelasTotalZeroException.class)
        .hasMessage("OS com total zero não pode gerar parcelas");
    verify(parcelaRepository, never()).saveAll(anyList());
  }

  @Test
  void shouldFailWhenOrderDoesNotExist() {
    when(ordemServicoRepository.buscarParaAtualizar(OS)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> emSemanal("2026-11-05T15:00:00Z", 1))
        .isInstanceOf(OrdemServicoNaoEncontradaException.class);
    verify(parcelaRepository, never()).saveAll(anyList());
  }

  private OrdemServico existeOs(StatusOS status, String total) {
    OrdemServico ordem =
        OrdemServico.builder().id(OS).status(status).valorTotal(valor(total)).build();
    when(ordemServicoRepository.buscarParaAtualizar(OS)).thenReturn(Optional.of(ordem));
    return ordem;
  }

  private void salvar() {
    when(parcelaRepository.saveAll(anyList())).thenAnswer(invocacao -> invocacao.getArgument(0));
  }

  private List<ParcelaResponse> emMensal(String instante, int numeroParcelas, int dia) {
    return noRelogio(instante)
        .gerar(OS, new GerarParcelasRequest(numeroParcelas, Periodicidade.MENSAL, dia));
  }

  private List<ParcelaResponse> emSemanal(String instante, int numeroParcelas) {
    return noRelogio(instante)
        .gerar(OS, new GerarParcelasRequest(numeroParcelas, Periodicidade.SEMANAL, null));
  }

  private OrdemServicoParcelaService noRelogio(String instante) {
    return new OrdemServicoParcelaService(
        ordemServicoRepository,
        parcelaRepository,
        Mappers.getMapper(ParcelaMapper.class),
        Clock.fixed(Instant.parse(instante), ZoneOffset.UTC));
  }

  private static List<LocalDate> vencimentos(List<ParcelaResponse> parcelas) {
    return parcelas.stream().map(ParcelaResponse::dataVencimento).toList();
  }

  private static BigDecimal valor(String valor) {
    return new BigDecimal(valor);
  }

  private static LocalDate data(String data) {
    return LocalDate.parse(data);
  }
}
