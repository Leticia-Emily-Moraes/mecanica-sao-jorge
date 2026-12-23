package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import br.com.mecanicasaojorge.api.entity.MovimentacaoEstoque;
import br.com.mecanicasaojorge.api.entity.Peca;
import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import br.com.mecanicasaojorge.api.entity.Usuario;
import br.com.mecanicasaojorge.api.mapper.MovimentacaoEstoqueMapper;
import br.com.mecanicasaojorge.api.repository.MovimentacaoEstoqueRepository;
import br.com.mecanicasaojorge.api.repository.PecaRepository;
import br.com.mecanicasaojorge.api.repository.UsuarioRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mapstruct.factory.Mappers;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class MovimentacaoEstoqueServiceTest {

  private static final Instant AGORA = Instant.parse("2026-11-27T12:00:00Z");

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
  void shouldAddQuantityToBalanceAndSaveMovementWithClockUserAndReasonWhenEntryIsValid() {
    Peca peca = Peca.builder().id(7L).quantidadeEstoque(0).build();
    Usuario usuario = new Usuario();
    given(usuarioRepository.getReferenceById(3L)).willReturn(usuario);
    given(movimentacaoRepository.save(any(MovimentacaoEstoque.class)))
        .willAnswer(inv -> inv.getArgument(0));

    service.registrar(peca, TipoMovimentacao.ENTRADA, 10, "Estoque inicial", 3L);

    ArgumentCaptor<MovimentacaoEstoque> salva = ArgumentCaptor.forClass(MovimentacaoEstoque.class);
    verify(movimentacaoRepository).save(salva.capture());
    MovimentacaoEstoque mov = salva.getValue();
    assertThat(peca.getQuantidadeEstoque()).isEqualTo(10);
    assertThat(mov.getPeca()).isSameAs(peca);
    assertThat(mov.getUsuario()).isSameAs(usuario);
    assertThat(mov.getTipo()).isEqualTo(TipoMovimentacao.ENTRADA);
    assertThat(mov.getQuantidade()).isEqualTo(10);
    assertThat(mov.getQuantidadeAnterior()).isZero();
    assertThat(mov.getQuantidadePosterior()).isEqualTo(10);
    assertThat(mov.getMotivo()).isEqualTo("Estoque inicial");
    assertThat(mov.getDataMovimento()).isEqualTo(AGORA);
    assertThat(mov.getOrdem()).isNull();
  }

  @Test
  void shouldRejectWithoutChangingBalanceWhenSignDoesNotMatchType() {
    Peca peca = Peca.builder().id(7L).quantidadeEstoque(5).build();

    assertThatThrownBy(() -> service.registrar(peca, TipoMovimentacao.ENTRADA, 0, "x", 3L))
        .isInstanceOf(IllegalArgumentException.class);
    assertThatThrownBy(() -> service.registrar(peca, TipoMovimentacao.ENTRADA, -2, "x", 3L))
        .isInstanceOf(IllegalArgumentException.class);
    assertThatThrownBy(() -> service.registrar(peca, TipoMovimentacao.SAIDA, 2, "x", 3L))
        .isInstanceOf(IllegalArgumentException.class);
    assertThatThrownBy(() -> service.registrar(peca, TipoMovimentacao.AJUSTE, 0, "x", 3L))
        .isInstanceOf(IllegalArgumentException.class);

    assertThat(peca.getQuantidadeEstoque()).isEqualTo(5);
    verify(movimentacaoRepository, never()).save(any());
  }

  @Test
  void shouldRejectBlankReason() {
    Peca peca = Peca.builder().id(7L).quantidadeEstoque(0).build();

    assertThatThrownBy(() -> service.registrar(peca, TipoMovimentacao.ENTRADA, 1, "   ", 3L))
        .isInstanceOf(IllegalArgumentException.class);

    verify(movimentacaoRepository, never()).save(any());
  }

  @Test
  void shouldChainBalancesWhenEntryFollowsExistingBalance() {
    Peca peca = Peca.builder().id(7L).quantidadeEstoque(5).build();
    given(usuarioRepository.getReferenceById(3L)).willReturn(new Usuario());
    given(movimentacaoRepository.save(any(MovimentacaoEstoque.class)))
        .willAnswer(inv -> inv.getArgument(0));

    MovimentacaoEstoque mov = service.registrar(peca, TipoMovimentacao.ENTRADA, 3, "x", 3L);

    assertThat(mov.getQuantidadeAnterior()).isEqualTo(5);
    assertThat(mov.getQuantidadePosterior()).isEqualTo(8);
    assertThat(peca.getQuantidadeEstoque()).isEqualTo(8);
  }

  @Test
  void shouldThrowWithoutSavingWhenBalanceWouldBeNegative() {
    Peca peca = Peca.builder().id(7L).quantidadeEstoque(2).build();

    assertThatThrownBy(() -> service.registrar(peca, TipoMovimentacao.SAIDA, -3, "x", 3L))
        .isInstanceOf(IllegalStateException.class);

    assertThat(peca.getQuantidadeEstoque()).isEqualTo(2);
    verify(movimentacaoRepository, never()).save(any());
  }

  @Test
  void shouldFailOnBalanceOverflowInsteadOfWrapping() {
    Peca peca = Peca.builder().id(7L).quantidadeEstoque(Integer.MAX_VALUE).build();

    assertThatThrownBy(() -> service.registrar(peca, TipoMovimentacao.ENTRADA, 1, "x", 3L))
        .isInstanceOf(ArithmeticException.class);
  }
}
