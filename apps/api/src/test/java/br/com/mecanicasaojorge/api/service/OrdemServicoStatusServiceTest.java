package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import br.com.mecanicasaojorge.api.dto.TransicaoStatusRequest;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.Peca;
import br.com.mecanicasaojorge.api.entity.StatusOS;
import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import br.com.mecanicasaojorge.api.exception.CampoInvalidoException;
import br.com.mecanicasaojorge.api.exception.OrdemServicoNaoEncontradaException;
import br.com.mecanicasaojorge.api.exception.TokenInvalidoException;
import br.com.mecanicasaojorge.api.exception.TransicaoStatusInvalidaException;
import br.com.mecanicasaojorge.api.repository.OrdemServicoPecaRepository;
import br.com.mecanicasaojorge.api.repository.OrdemServicoPecaRepository.QuantidadePorPeca;
import br.com.mecanicasaojorge.api.repository.OrdemServicoRepository;
import br.com.mecanicasaojorge.api.repository.PecaRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/** Regras da mudanca de status e da devolucao de pecas (F20). Dados ficticios. */
@ExtendWith(OutputCaptureExtension.class)
class OrdemServicoStatusServiceTest {

  private static final long OS = 7L;
  private static final String USUARIO = "3";

  private final OrdemServicoRepository ordens = mock(OrdemServicoRepository.class);
  private final OrdemServicoPecaRepository itensPeca = mock(OrdemServicoPecaRepository.class);
  private final PecaRepository pecas = mock(PecaRepository.class);
  private final MovimentacaoEstoqueService estoque = mock(MovimentacaoEstoqueService.class);
  private final OrdemServicoService detalhe = mock(OrdemServicoService.class);

  private final OrdemServicoStatusService service =
      new OrdemServicoStatusService(ordens, itensPeca, pecas, estoque, detalhe);

  @BeforeEach
  void abrirSincronizacao() {
    TransactionSynchronizationManager.initSynchronization();
  }

  @AfterEach
  void fecharSincronizacao() {
    TransactionSynchronizationManager.clearSynchronization();
  }

  @Test
  void shouldLogAcceptedOnlyWhenTransactionCommits(CapturedOutput saida) {
    ordemEm(StatusOS.ABERTA);

    mudar(StatusOS.EM_ANALISE);

    assertThat(saida.getOut()).doesNotContain("resultado=ACEITA");

    TransactionSynchronizationManager.getSynchronizations()
        .forEach(TransactionSynchronization::afterCommit);

    assertThat(saida.getOut())
        .contains(
            "ordens-servico.status ordemId=7 origem=ABERTA destino=EM_ANALISE resultado=ACEITA");
  }

  @Test
  void shouldChangeStatusWithoutTouchingStockWhenTransitionIsCommon() {
    OrdemServico ordem = ordemEm(StatusOS.ABERTA);

    mudar(StatusOS.EM_ANALISE);

    assertThat(ordem.getStatus()).isEqualTo(StatusOS.EM_ANALISE);
    verifyNoInteractions(itensPeca, pecas, estoque);
    verify(detalhe).detalhar(OS);
  }

  @ParameterizedTest
  @EnumSource(
      value = StatusOS.class,
      names = {"FINALIZADA", "ENTREGUE", "CANCELADA"})
  void shouldRefuseCancelWithoutTouchingStockWhenOrderCannotBeCanceled(StatusOS origem) {
    OrdemServico ordem = ordemEm(origem);

    assertThatThrownBy(() -> mudar(StatusOS.CANCELADA))
        .isInstanceOf(TransicaoStatusInvalidaException.class)
        .hasMessage("Transição de status inválida");
    assertThat(ordem.getStatus()).isEqualTo(origem);
    verifyNoInteractions(itensPeca, pecas, estoque, detalhe);
  }

  @Test
  void shouldRegisterOnePositiveAdjustmentPerPartWhenOrderIsCanceled() {
    OrdemServico ordem = ordemEm(StatusOS.EM_ANDAMENTO);
    Peca primeira = Peca.builder().id(1L).quantidadeEstoque(8).build();
    Peca inativa = Peca.builder().id(2L).quantidadeEstoque(3).ativo(false).build();
    List<QuantidadePorPeca> totais = List.of(total(1L, 2L), total(2L, 1L));
    when(itensPeca.somarQuantidadePorPeca(OS)).thenReturn(totais);
    when(pecas.buscarVariasParaAtualizar(List.of(1L, 2L))).thenReturn(List.of(primeira, inativa));

    mudar(StatusOS.CANCELADA);

    verify(estoque)
        .registrar(primeira, TipoMovimentacao.AJUSTE, 2, "Cancelamento da OS 7", 3L, ordem);
    verify(estoque)
        .registrar(inativa, TipoMovimentacao.AJUSTE, 1, "Cancelamento da OS 7", 3L, ordem);
    assertThat(ordem.getStatus()).isEqualTo(StatusOS.CANCELADA);
  }

  @Test
  void shouldNotLockPartsWhenCanceledOrderHasNone() {
    OrdemServico ordem = ordemEm(StatusOS.ABERTA);
    when(itensPeca.somarQuantidadePorPeca(OS)).thenReturn(List.of());

    mudar(StatusOS.CANCELADA);

    assertThat(ordem.getStatus()).isEqualTo(StatusOS.CANCELADA);
    verifyNoInteractions(pecas, estoque);
  }

  @Test
  void shouldKeepStatusWhenAPartOfTheOrderIsNotFound() {
    OrdemServico ordem = ordemEm(StatusOS.EM_ANDAMENTO);
    List<QuantidadePorPeca> totais = List.of(total(1L, 2L));
    when(itensPeca.somarQuantidadePorPeca(OS)).thenReturn(totais);
    when(pecas.buscarVariasParaAtualizar(any())).thenReturn(List.of());

    assertThatThrownBy(() -> mudar(StatusOS.CANCELADA)).isInstanceOf(IllegalStateException.class);
    assertThat(ordem.getStatus()).isEqualTo(StatusOS.EM_ANDAMENTO);
    verifyNoInteractions(estoque);
  }

  @Test
  void shouldThrowNotFoundWhenOrderDoesNotExist() {
    when(ordens.buscarParaAtualizar(OS)).thenReturn(Optional.empty());
    when(ordens.findById(OS)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> mudar(StatusOS.EM_ANALISE))
        .isInstanceOf(OrdemServicoNaoEncontradaException.class);
    assertThatThrownBy(() -> service.listarTransicoes(OS))
        .isInstanceOf(OrdemServicoNaoEncontradaException.class);
    verifyNoInteractions(itensPeca, pecas, estoque, detalhe);
  }

  @Test
  void shouldPointStatusFieldWhenRequestHasNoBody() {
    assertThatThrownBy(() -> service.mudarStatus(OS, null, USUARIO))
        .isInstanceOfSatisfying(
            CampoInvalidoException.class,
            erro -> assertThat(erro.getErro().campo()).isEqualTo("status"));
    verifyNoInteractions(ordens, itensPeca, pecas, estoque, detalhe);
  }

  @Test
  void shouldRejectTokenWhenSubjectIsNotAUserId() {
    assertThatThrownBy(
            () -> service.mudarStatus(OS, new TransicaoStatusRequest(StatusOS.EM_ANALISE), "outro"))
        .isInstanceOf(TokenInvalidoException.class);
    verifyNoInteractions(ordens, itensPeca, pecas, estoque);
  }

  @Test
  void shouldListAllowedStatusesWhenOrderIsInAnalysis() {
    when(ordens.findById(OS))
        .thenReturn(Optional.of(OrdemServico.builder().id(OS).status(StatusOS.EM_ANALISE).build()));

    assertThat(service.listarTransicoes(OS))
        .containsExactly(StatusOS.AGUARDANDO_PECA, StatusOS.EM_ANDAMENTO, StatusOS.CANCELADA);
  }

  private void mudar(StatusOS destino) {
    service.mudarStatus(OS, new TransicaoStatusRequest(destino), USUARIO);
  }

  private OrdemServico ordemEm(StatusOS status) {
    OrdemServico ordem = OrdemServico.builder().id(OS).status(status).build();
    when(ordens.buscarParaAtualizar(OS)).thenReturn(Optional.of(ordem));
    return ordem;
  }

  private static QuantidadePorPeca total(long pecaId, long quantidade) {
    QuantidadePorPeca total = mock(QuantidadePorPeca.class);
    when(total.getPecaId()).thenReturn(pecaId);
    when(total.getQuantidade()).thenReturn(quantidade);
    return total;
  }
}
