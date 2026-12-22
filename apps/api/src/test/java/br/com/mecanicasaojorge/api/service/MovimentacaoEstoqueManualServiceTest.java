package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import br.com.mecanicasaojorge.api.dto.MovimentacaoEstoqueRequest;
import br.com.mecanicasaojorge.api.dto.MovimentacaoEstoqueResponse;
import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.entity.MovimentacaoEstoque;
import br.com.mecanicasaojorge.api.entity.Peca;
import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import br.com.mecanicasaojorge.api.entity.Usuario;
import br.com.mecanicasaojorge.api.exception.CampoInvalidoException;
import br.com.mecanicasaojorge.api.exception.CodigoErro;
import br.com.mecanicasaojorge.api.exception.EstoqueInsuficienteException;
import br.com.mecanicasaojorge.api.exception.PecaNaoEncontradaException;
import br.com.mecanicasaojorge.api.exception.TokenInvalidoException;
import br.com.mecanicasaojorge.api.mapper.MovimentacaoEstoqueMapper;
import br.com.mecanicasaojorge.api.repository.MovimentacaoEstoqueRepository;
import br.com.mecanicasaojorge.api.repository.PecaRepository;
import br.com.mecanicasaojorge.api.repository.UsuarioRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mapstruct.factory.Mappers;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

/** Movimentacao manual e historico (F16, US-CAT-26 a US-CAT-43) sem banco. */
@ExtendWith(MockitoExtension.class)
class MovimentacaoEstoqueManualServiceTest {

  private static final Instant AGORA = Instant.parse("2026-12-22T12:00:00Z");
  private static final long PECA_ID = 7L;
  private static final String USUARIO_ID = "3";

  @Mock private MovimentacaoEstoqueRepository movimentacaoRepository;
  @Mock private UsuarioRepository usuarioRepository;
  @Mock private PecaRepository pecaRepository;

  private final MovimentacaoEstoqueMapper mapper =
      Mappers.getMapper(MovimentacaoEstoqueMapper.class);

  private MovimentacaoEstoqueService service;

  @BeforeEach
  void setUp() {
    service =
        new MovimentacaoEstoqueService(
            movimentacaoRepository,
            usuarioRepository,
            pecaRepository,
            mapper,
            Clock.fixed(AGORA, ZoneOffset.UTC));
  }

  @Test
  void shouldSumQuantityAndRecordBalancesWhenEntryIsValid() {
    Peca peca = pecaComSaldo(10);

    MovimentacaoEstoqueResponse resposta =
        service.registrarManual(PECA_ID, pedido(TipoMovimentacao.ENTRADA, 5), USUARIO_ID);

    assertThat(peca.getQuantidadeEstoque()).isEqualTo(15);
    assertThat(resposta.tipo()).isEqualTo(TipoMovimentacao.ENTRADA);
    assertThat(resposta.quantidade()).isEqualTo(5);
    assertThat(resposta.quantidadeAnterior()).isEqualTo(10);
    assertThat(resposta.quantidadePosterior()).isEqualTo(15);
    assertThat(resposta.criadoEm()).isEqualTo(AGORA);
    assertThat(resposta.usuario().id()).isEqualTo(3L);
    assertThat(resposta.usuario().nome()).isEqualTo("Ana Teste");
  }

  @Test
  void shouldSubtractQuantityAndReturnNegativeDeltaWhenExitHasEnoughStock() {
    Peca peca = pecaComSaldo(10);

    MovimentacaoEstoqueResponse resposta =
        service.registrarManual(PECA_ID, pedido(TipoMovimentacao.SAIDA, 4), USUARIO_ID);

    assertThat(peca.getQuantidadeEstoque()).isEqualTo(6);
    assertThat(resposta.quantidade()).isEqualTo(-4);
    assertThat(resposta.quantidadeAnterior()).isEqualTo(10);
    assertThat(resposta.quantidadePosterior()).isEqualTo(6);
  }

  @Test
  void shouldThrowInsufficientStockWithoutSavingWhenExitExceedsBalance() {
    Peca peca = pecaComSaldo(3);

    assertThatThrownBy(
            () -> service.registrarManual(PECA_ID, pedido(TipoMovimentacao.SAIDA, 5), USUARIO_ID))
        .isInstanceOfSatisfying(
            EstoqueInsuficienteException.class,
            ex -> assertThat(ex.getCodigo()).isEqualTo(CodigoErro.ESTOQUE_INSUFICIENTE));

    assertThat(peca.getQuantidadeEstoque()).isEqualTo(3);
    verify(movimentacaoRepository, never()).save(any());
  }

  @Test
  void shouldZeroBalanceWhenExitEqualsBalance() {
    Peca peca = pecaComSaldo(10);

    MovimentacaoEstoqueResponse resposta =
        service.registrarManual(PECA_ID, pedido(TipoMovimentacao.SAIDA, 10), USUARIO_ID);

    assertThat(peca.getQuantidadeEstoque()).isZero();
    assertThat(resposta.quantidadePosterior()).isZero();
  }

  @Test
  void shouldSetBalanceToCountedValueWhenAdjustIsValid() {
    Peca peca = pecaComSaldo(10);

    MovimentacaoEstoqueResponse resposta =
        service.registrarManual(PECA_ID, pedido(TipoMovimentacao.AJUSTE, 7), USUARIO_ID);

    assertThat(peca.getQuantidadeEstoque()).isEqualTo(7);
    assertThat(resposta.quantidade()).isEqualTo(-3);
    assertThat(resposta.quantidadeAnterior()).isEqualTo(10);
    assertThat(resposta.quantidadePosterior()).isEqualTo(7);
  }

  @Test
  void shouldAllowAdjustUpwardWhenCountIsAboveBalance() {
    Peca peca = pecaComSaldo(2);

    MovimentacaoEstoqueResponse resposta =
        service.registrarManual(PECA_ID, pedido(TipoMovimentacao.AJUSTE, 9), USUARIO_ID);

    assertThat(peca.getQuantidadeEstoque()).isEqualTo(9);
    assertThat(resposta.quantidade()).isEqualTo(7);
  }

  @Test
  void shouldZeroBalanceWhenAdjustCountIsZero() {
    Peca peca = pecaComSaldo(10);

    MovimentacaoEstoqueResponse resposta =
        service.registrarManual(PECA_ID, pedido(TipoMovimentacao.AJUSTE, 0), USUARIO_ID);

    assertThat(peca.getQuantidadeEstoque()).isZero();
    assertThat(resposta.quantidade()).isEqualTo(-10);
  }

  @Test
  void shouldRejectWithoutLockWhenAdjustIsNegative() {
    assertThatThrownBy(
            () -> service.registrarManual(PECA_ID, pedido(TipoMovimentacao.AJUSTE, -1), USUARIO_ID))
        .isInstanceOf(CampoInvalidoException.class);

    verify(pecaRepository, never()).buscarParaAtualizar(any());
    verify(movimentacaoRepository, never()).save(any());
  }

  @Test
  void shouldRejectWhenAdjustEqualsCurrentBalance() {
    Peca peca = pecaComSaldo(10);

    assertThatThrownBy(
            () -> service.registrarManual(PECA_ID, pedido(TipoMovimentacao.AJUSTE, 10), USUARIO_ID))
        .isInstanceOfSatisfying(
            CampoInvalidoException.class,
            ex -> {
              assertThat(ex.getErro().campo()).isEqualTo("quantidade");
              assertThat(ex.getErro().chave())
                  .isEqualTo(MovimentacaoEstoqueService.CHAVE_AJUSTE_IGUAL);
            });

    assertThat(peca.getQuantidadeEstoque()).isEqualTo(10);
    verify(movimentacaoRepository, never()).save(any());
  }

  @Test
  void shouldRejectWithoutLockWhenEntryOrExitIsZeroOrNegative() {
    for (TipoMovimentacao tipo : List.of(TipoMovimentacao.ENTRADA, TipoMovimentacao.SAIDA)) {
      for (int quantidade : new int[] {0, -1}) {
        assertThatThrownBy(
                () -> service.registrarManual(PECA_ID, pedido(tipo, quantidade), USUARIO_ID))
            .isInstanceOf(CampoInvalidoException.class);
      }
    }

    verify(pecaRepository, never()).buscarParaAtualizar(any());
  }

  @Test
  void shouldThrowTokenInvalidoAndTouchNothingWhenSubjectIsNotNumeric() {
    assertThatThrownBy(
            () -> service.registrarManual(PECA_ID, pedido(TipoMovimentacao.ENTRADA, 1), "abc"))
        .isInstanceOf(TokenInvalidoException.class);

    verify(pecaRepository, never()).buscarParaAtualizar(any());
    verify(movimentacaoRepository, never()).save(any());
  }

  @Test
  void shouldRejectEntryThatWouldOverflowInteger() {
    Peca peca = pecaComSaldo(Integer.MAX_VALUE);

    assertThatThrownBy(
            () -> service.registrarManual(PECA_ID, pedido(TipoMovimentacao.ENTRADA, 1), USUARIO_ID))
        .isInstanceOfSatisfying(
            CampoInvalidoException.class,
            ex ->
                assertThat(ex.getErro().chave())
                    .isEqualTo(MovimentacaoEstoqueService.CHAVE_LIMITE));

    assertThat(peca.getQuantidadeEstoque()).isEqualTo(Integer.MAX_VALUE);
    verify(movimentacaoRepository, never()).save(any());
  }

  @Test
  void shouldThrowNotFoundWhenPecaDoesNotExistOnRegister() {
    given(pecaRepository.buscarParaAtualizar(PECA_ID)).willReturn(Optional.empty());

    assertThatThrownBy(
            () -> service.registrarManual(PECA_ID, pedido(TipoMovimentacao.ENTRADA, 1), USUARIO_ID))
        .isInstanceOf(PecaNaoEncontradaException.class);

    verify(movimentacaoRepository, never()).save(any());
  }

  @Test
  void shouldThrowNotFoundWhenPecaDoesNotExistOnList() {
    given(pecaRepository.existsById(PECA_ID)).willReturn(false);

    assertThatThrownBy(() -> service.listar(PECA_ID, 0, 20))
        .isInstanceOf(PecaNaoEncontradaException.class);

    verify(movimentacaoRepository, never()).findByPecaId(any(), any());
  }

  @Test
  void shouldReturnEmptyPageWhenPecaHasNoMovements() {
    given(pecaRepository.existsById(PECA_ID)).willReturn(true);
    given(movimentacaoRepository.findByPecaId(any(), any()))
        .willReturn(new PageImpl<>(List.of(), PageRequest.of(0, 20), 0));

    PaginaResponse<MovimentacaoEstoqueResponse> pagina = service.listar(PECA_ID, 0, 20);

    assertThat(pagina.itens()).isEmpty();
    assertThat(pagina.totalItens()).isZero();
  }

  @Test
  void shouldMapHistoryWithUserIdAndNameOnly() {
    given(pecaRepository.existsById(PECA_ID)).willReturn(true);
    MovimentacaoEstoque mov =
        MovimentacaoEstoque.builder()
            .id(1L)
            .usuario(usuario())
            .tipo(TipoMovimentacao.ENTRADA)
            .quantidade(5)
            .quantidadeAnterior(0)
            .quantidadePosterior(5)
            .dataMovimento(AGORA)
            .motivo("Compra")
            .build();
    given(movimentacaoRepository.findByPecaId(any(), any()))
        .willReturn(new PageImpl<>(List.of(mov), PageRequest.of(0, 20), 1));

    PaginaResponse<MovimentacaoEstoqueResponse> pagina = service.listar(PECA_ID, 0, 20);

    assertThat(pagina.itens()).hasSize(1);
    MovimentacaoEstoqueResponse item = pagina.itens().get(0);
    assertThat(item.motivo()).isEqualTo("Compra");
    assertThat(item.criadoEm()).isEqualTo(AGORA);
    assertThat(item.usuario().nome()).isEqualTo("Ana Teste");
  }

  private Peca pecaComSaldo(int saldo) {
    Peca peca = Peca.builder().id(PECA_ID).quantidadeEstoque(saldo).build();
    given(pecaRepository.buscarParaAtualizar(PECA_ID)).willReturn(Optional.of(peca));
    // Stubs do caminho de gravacao: so valem quando a regra deixa chegar ate o save.
    lenient().when(usuarioRepository.getReferenceById(3L)).thenReturn(usuario());
    lenient()
        .when(movimentacaoRepository.save(any(MovimentacaoEstoque.class)))
        .thenAnswer(inv -> inv.getArgument(0));
    return peca;
  }

  private static Usuario usuario() {
    return Usuario.builder().id(3L).nome("Ana Teste").email("ana@oficina.test").build();
  }

  private static MovimentacaoEstoqueRequest pedido(TipoMovimentacao tipo, int quantidade) {
    return new MovimentacaoEstoqueRequest(tipo, quantidade, "Motivo de teste");
  }
}
