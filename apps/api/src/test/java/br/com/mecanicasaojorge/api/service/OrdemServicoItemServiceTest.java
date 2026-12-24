package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import br.com.mecanicasaojorge.api.dto.DescontoRequest;
import br.com.mecanicasaojorge.api.dto.ItemPecaRequest;
import br.com.mecanicasaojorge.api.dto.ItemServicoRequest;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.OrdemServicoPeca;
import br.com.mecanicasaojorge.api.entity.OrdemServicoServico;
import br.com.mecanicasaojorge.api.entity.Peca;
import br.com.mecanicasaojorge.api.entity.Servico;
import br.com.mecanicasaojorge.api.entity.StatusOS;
import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import br.com.mecanicasaojorge.api.exception.DescontoImpedeRemocaoException;
import br.com.mecanicasaojorge.api.exception.DescontoMaiorQueItensException;
import br.com.mecanicasaojorge.api.exception.EstoqueInsuficienteNaOrdemException;
import br.com.mecanicasaojorge.api.exception.ItemOrdemServicoNaoEncontradoException;
import br.com.mecanicasaojorge.api.exception.OrdemServicoNaoEditavelException;
import br.com.mecanicasaojorge.api.exception.OrdemServicoNaoEncontradaException;
import br.com.mecanicasaojorge.api.exception.PecaInativaException;
import br.com.mecanicasaojorge.api.exception.ServicoInativoException;
import br.com.mecanicasaojorge.api.exception.ServicoNaoEncontradoException;
import br.com.mecanicasaojorge.api.exception.TokenInvalidoException;
import br.com.mecanicasaojorge.api.exception.ValorOrdemAcimaDoLimiteException;
import br.com.mecanicasaojorge.api.repository.OrdemServicoPecaRepository;
import br.com.mecanicasaojorge.api.repository.OrdemServicoRepository;
import br.com.mecanicasaojorge.api.repository.OrdemServicoServicoRepository;
import br.com.mecanicasaojorge.api.repository.PecaRepository;
import br.com.mecanicasaojorge.api.repository.ServicoRepository;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.ArgumentCaptor;

/** Regras dos itens e do desconto da OS (F19). Dados ficticios. */
class OrdemServicoItemServiceTest {

  private static final long OS = 7L;
  private static final String USUARIO = "3";

  private final OrdemServicoRepository ordens = mock(OrdemServicoRepository.class);
  private final OrdemServicoServicoRepository itensServico =
      mock(OrdemServicoServicoRepository.class);
  private final OrdemServicoPecaRepository itensPeca = mock(OrdemServicoPecaRepository.class);
  private final ServicoRepository servicos = mock(ServicoRepository.class);
  private final PecaRepository pecas = mock(PecaRepository.class);
  private final MovimentacaoEstoqueService estoque = mock(MovimentacaoEstoqueService.class);
  private final OrdemServicoService detalhe = mock(OrdemServicoService.class);

  private final OrdemServicoItemService service =
      new OrdemServicoItemService(
          ordens, itensServico, itensPeca, servicos, pecas, estoque, detalhe);

  private OrdemServico ordem;

  @BeforeEach
  void setUp() {
    ordem =
        OrdemServico.builder()
            .id(OS)
            .status(StatusOS.ABERTA)
            .subtotalServicos(zero())
            .subtotalPecas(zero())
            .desconto(zero())
            .valorTotal(zero())
            .build();
    when(ordens.buscarParaAtualizar(OS)).thenReturn(Optional.of(ordem));
    somas("0", "0");
    when(itensServico.saveAndFlush(any())).thenAnswer(chamada -> chamada.getArgument(0));
    when(itensPeca.saveAndFlush(any())).thenAnswer(chamada -> chamada.getArgument(0));
  }

  @Test
  void shouldFreezeCatalogValueWhenServiceItemIsAdded() {
    catalogoServico(true, "80.00");

    service.incluirServico(OS, new ItemServicoRequest(5L, 2), USUARIO);

    ArgumentCaptor<OrdemServicoServico> item = ArgumentCaptor.forClass(OrdemServicoServico.class);
    verify(itensServico).saveAndFlush(item.capture());
    assertThat(item.getValue().getValorCobrado()).isEqualByComparingTo("80.00");
    assertThat(item.getValue().getQuantidade()).isEqualTo(2);
    assertThat(item.getValue().getSubtotal()).isNull();
  }

  @Test
  void shouldRejectWhenServiceIsInactive() {
    catalogoServico(false, "80.00");

    assertThatThrownBy(() -> service.incluirServico(OS, new ItemServicoRequest(5L, 1), USUARIO))
        .isInstanceOf(ServicoInativoException.class);
    verify(itensServico, never()).saveAndFlush(any());
  }

  @Test
  void shouldThrowNotFoundWhenServiceDoesNotExist() {
    when(servicos.findById(5L)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service.incluirServico(OS, new ItemServicoRequest(5L, 1), USUARIO))
        .isInstanceOf(ServicoNaoEncontradoException.class);
  }

  @Test
  void shouldThrowNotFoundWhenOrderDoesNotExist() {
    when(ordens.buscarParaAtualizar(99L)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service.incluirServico(99L, new ItemServicoRequest(5L, 1), USUARIO))
        .isInstanceOf(OrdemServicoNaoEncontradaException.class);
    verifyNoInteractions(servicos, pecas, estoque);
  }

  @ParameterizedTest
  @EnumSource(
      value = StatusOS.class,
      names = {"FINALIZADA", "ENTREGUE", "CANCELADA"})
  void shouldRejectEveryWriteWhenStatusIsNotEditable(StatusOS status) {
    ordem.setStatus(status);

    assertThatThrownBy(() -> service.incluirServico(OS, new ItemServicoRequest(5L, 1), USUARIO))
        .isInstanceOf(OrdemServicoNaoEditavelException.class);
    assertThatThrownBy(() -> service.incluirPeca(OS, new ItemPecaRequest(9L, 1), USUARIO))
        .isInstanceOf(OrdemServicoNaoEditavelException.class);
    assertThatThrownBy(() -> service.removerServico(OS, 1L, USUARIO))
        .isInstanceOf(OrdemServicoNaoEditavelException.class);
    assertThatThrownBy(() -> service.removerPeca(OS, 1L, USUARIO))
        .isInstanceOf(OrdemServicoNaoEditavelException.class);
    assertThatThrownBy(() -> service.aplicarDesconto(OS, desconto("0"), USUARIO))
        .isInstanceOf(OrdemServicoNaoEditavelException.class);
    verifyNoInteractions(itensServico, itensPeca, servicos, pecas, estoque);
  }

  @ParameterizedTest
  @EnumSource(
      value = StatusOS.class,
      names = {"ABERTA", "EM_ANALISE", "AGUARDANDO_PECA", "EM_ANDAMENTO"})
  void shouldAcceptChangeWhenStatusIsEditable(StatusOS status) {
    ordem.setStatus(status);
    catalogoServico(true, "80.00");

    service.incluirServico(OS, new ItemServicoRequest(5L, 1), USUARIO);

    verify(itensServico).saveAndFlush(any());
  }

  @Test
  void shouldRegisterExitLinkedToOrderWhenPartIsAdded() {
    Peca peca = catalogoPeca(true, 10);

    service.incluirPeca(OS, new ItemPecaRequest(9L, 3), USUARIO);

    ArgumentCaptor<OrdemServicoPeca> item = ArgumentCaptor.forClass(OrdemServicoPeca.class);
    verify(itensPeca).saveAndFlush(item.capture());
    assertThat(item.getValue().getValorUnitarioCobrado()).isEqualByComparingTo("25.00");
    verify(estoque).registrar(peca, TipoMovimentacao.SAIDA, -3, "Uso na OS 7", 3L, ordem);
  }

  @Test
  void shouldRejectAndWriteNothingWhenStockIsInsufficient() {
    catalogoPeca(true, 2);

    assertThatThrownBy(() -> service.incluirPeca(OS, new ItemPecaRequest(9L, 3), USUARIO))
        .isInstanceOf(EstoqueInsuficienteNaOrdemException.class);
    verify(itensPeca, never()).saveAndFlush(any());
    verifyNoInteractions(estoque);
  }

  @Test
  void shouldRejectWhenPartIsInactive() {
    catalogoPeca(false, 10);

    assertThatThrownBy(() -> service.incluirPeca(OS, new ItemPecaRequest(9L, 1), USUARIO))
        .isInstanceOf(PecaInativaException.class);
    verifyNoInteractions(estoque);
  }

  @Test
  void shouldRejectWhenItemsSumExceedsColumnLimit() {
    somas("99999999.00", "0");
    catalogoServico(true, "1.00");

    assertThatThrownBy(() -> service.incluirServico(OS, new ItemServicoRequest(5L, 1), USUARIO))
        .isInstanceOf(ValorOrdemAcimaDoLimiteException.class);
    verify(itensServico, never()).saveAndFlush(any());
  }

  @Test
  void shouldRejectBeforeAnyReadWhenSubjectIsNotNumeric() {
    assertThatThrownBy(() -> service.incluirPeca(OS, new ItemPecaRequest(9L, 1), "abc"))
        .isInstanceOf(TokenInvalidoException.class);
    verifyNoInteractions(ordens, pecas, estoque);
  }

  @Test
  void shouldRegisterEntryLinkedToOrderWhenPartItemIsRemoved() {
    Peca peca = catalogoPeca(true, 7);
    OrdemServicoPeca item = itemPeca(peca, 3);

    service.removerPeca(OS, 1L, USUARIO);

    verify(itensPeca).delete(item);
    verify(estoque).registrar(peca, TipoMovimentacao.ENTRADA, 3, "Estorno da OS 7", 3L, ordem);
  }

  @Test
  void shouldNotTouchStockWhenServiceItemIsRemoved() {
    OrdemServicoServico item = OrdemServicoServico.builder().id(1L).ordem(ordem).build();
    when(itensServico.findByIdAndOrdemId(1L, OS)).thenReturn(Optional.of(item));

    service.removerServico(OS, 1L, USUARIO);

    verify(itensServico).delete(item);
    verifyNoInteractions(estoque, pecas);
  }

  @Test
  void shouldThrowNotFoundWhenItemIsNotFromOrder() {
    when(itensServico.findByIdAndOrdemId(1L, OS)).thenReturn(Optional.empty());
    when(itensPeca.findByIdAndOrdemId(1L, OS)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service.removerServico(OS, 1L, USUARIO))
        .isInstanceOf(ItemOrdemServicoNaoEncontradoException.class);
    assertThatThrownBy(() -> service.removerPeca(OS, 1L, USUARIO))
        .isInstanceOf(ItemOrdemServicoNaoEncontradoException.class);
    verifyNoInteractions(estoque);
  }

  @Test
  void shouldRefuseRemovalWhenDiscountWouldExceedRemainingItems() {
    ordem.setDesconto(new BigDecimal("300.00"));
    somas("200.00", "0");
    itemPeca(catalogoPeca(true, 7), 3);

    assertThatThrownBy(() -> service.removerPeca(OS, 1L, USUARIO))
        .isInstanceOf(DescontoImpedeRemocaoException.class);
    verifyNoInteractions(estoque);
  }

  @Test
  void shouldSetTotalsWhenDiscountIsValid() {
    somas("300.00", "200.00");

    service.aplicarDesconto(OS, desconto("50"), USUARIO);

    assertThat(ordem.getDesconto()).isEqualByComparingTo("50.00");
    assertThat(ordem.getSubtotalServicos()).isEqualByComparingTo("300.00");
    assertThat(ordem.getSubtotalPecas()).isEqualByComparingTo("200.00");
    assertThat(ordem.getValorTotal()).isEqualByComparingTo("450.00");
  }

  @Test
  void shouldRejectDiscountWhenGreaterThanItems() {
    somas("500.00", "0");

    assertThatThrownBy(() -> service.aplicarDesconto(OS, desconto("500.01"), USUARIO))
        .isInstanceOf(DescontoMaiorQueItensException.class);
  }

  @Test
  void shouldAcceptZeroDiscountWhenOrderHasNoItems() {
    service.aplicarDesconto(OS, desconto("0"), USUARIO);

    assertThat(ordem.getValorTotal()).isEqualByComparingTo("0.00");
  }

  private void somas(String servico, String peca) {
    when(itensServico.somarSubtotais(OS)).thenReturn(new BigDecimal(servico));
    when(itensPeca.somarSubtotais(OS)).thenReturn(new BigDecimal(peca));
  }

  private void catalogoServico(boolean ativo, String valor) {
    Servico servico =
        Servico.builder()
            .id(5L)
            .nome("Revisao")
            .valorPadraoMaoObra(new BigDecimal(valor))
            .ativo(ativo)
            .build();
    when(servicos.findById(5L)).thenReturn(Optional.of(servico));
  }

  private Peca catalogoPeca(boolean ativo, int saldo) {
    Peca peca =
        Peca.builder()
            .id(9L)
            .nome("Filtro")
            .precoVenda(new BigDecimal("25.00"))
            .quantidadeEstoque(saldo)
            .ativo(ativo)
            .build();
    when(pecas.buscarParaAtualizar(9L)).thenReturn(Optional.of(peca));
    return peca;
  }

  private OrdemServicoPeca itemPeca(Peca peca, int quantidade) {
    OrdemServicoPeca item =
        OrdemServicoPeca.builder().id(1L).ordem(ordem).peca(peca).quantidade(quantidade).build();
    when(itensPeca.findByIdAndOrdemId(1L, OS)).thenReturn(Optional.of(item));
    return item;
  }

  private static DescontoRequest desconto(String valor) {
    return new DescontoRequest(new BigDecimal(valor));
  }

  private static BigDecimal zero() {
    return new BigDecimal("0.00");
  }
}
