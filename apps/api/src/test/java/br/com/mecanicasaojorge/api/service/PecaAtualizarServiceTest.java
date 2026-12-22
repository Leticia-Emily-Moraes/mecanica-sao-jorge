package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

import br.com.mecanicasaojorge.api.dto.PecaAtualizarRequest;
import br.com.mecanicasaojorge.api.dto.PecaResponse;
import br.com.mecanicasaojorge.api.entity.Peca;
import br.com.mecanicasaojorge.api.exception.CodigoErro;
import br.com.mecanicasaojorge.api.exception.PecaNaoEncontradaException;
import br.com.mecanicasaojorge.api.mapper.PecaMapperImpl;
import br.com.mecanicasaojorge.api.repository.PecaRepository;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/** Edicao de peca (F15): mapper real, repositorio e movimentacao simulados. */
@ExtendWith(MockitoExtension.class)
class PecaAtualizarServiceTest {

  @Mock private PecaRepository pecaRepository;
  @Mock private MovimentacaoEstoqueService movimentacaoEstoqueService;

  private PecaService pecaService;

  @BeforeEach
  void setUp() {
    pecaService = new PecaService(pecaRepository, new PecaMapperImpl(), movimentacaoEstoqueService);
  }

  @Test
  void shouldChangeOnlyFourFieldsAndKeepCodeQuantityAndActiveWhenPecaExists() {
    Peca existente = peca(7L, 3, 2, false);
    given(pecaRepository.findById(7L)).willReturn(Optional.of(existente));
    given(pecaRepository.saveAndFlush(existente)).willReturn(existente);

    PecaResponse resposta =
        pecaService.atualizar(7L, request("Novo nome", "20.00", "30.00", 4), "3");

    assertThat(existente.getNome()).isEqualTo("Novo nome");
    assertThat(existente.getCusto()).isEqualByComparingTo("20.00");
    assertThat(existente.getPrecoVenda()).isEqualByComparingTo("30.00");
    assertThat(existente.getEstoqueMinimo()).isEqualTo(4);
    assertThat(existente.getCodigo()).isEqualTo("FO-100");
    assertThat(existente.getQuantidadeEstoque()).isEqualTo(3);
    assertThat(existente.isAtivo()).isFalse();
    assertThat(resposta.id()).isEqualTo(7L);
    assertThat(resposta.quantidadeEstoque()).isEqualTo(3);
  }

  @Test
  void shouldNeverRegisterStockMovementWhenPecaIsEdited() {
    Peca existente = peca(7L, 3, 2, true);
    given(pecaRepository.findById(7L)).willReturn(Optional.of(existente));
    given(pecaRepository.saveAndFlush(existente)).willReturn(existente);

    pecaService.atualizar(7L, request("Filtro", "18.50", "25.00", 9), "3");

    verifyNoInteractions(movimentacaoEstoqueService);
  }

  @Test
  void shouldFlagLowStockInResponseWhenMinimumIsRaisedAboveQuantity() {
    Peca existente = peca(7L, 3, 2, true);
    given(pecaRepository.findById(7L)).willReturn(Optional.of(existente));
    given(pecaRepository.saveAndFlush(existente)).willReturn(existente);

    PecaResponse resposta = pecaService.atualizar(7L, request("Filtro", "18.50", "25.00", 5), "3");

    assertThat(resposta.estoqueBaixo()).isTrue();
  }

  @Test
  void shouldFlagLowStockWhenQuantityEqualsMinimum() {
    Peca existente = peca(7L, 3, 2, true);
    given(pecaRepository.findById(7L)).willReturn(Optional.of(existente));
    given(pecaRepository.saveAndFlush(existente)).willReturn(existente);

    PecaResponse resposta = pecaService.atualizar(7L, request("Filtro", "18.50", "25.00", 3), "3");

    assertThat(resposta.estoqueBaixo()).isTrue();
  }

  @Test
  void shouldNotFlagLowStockWhenMinimumIsLoweredBelowQuantity() {
    Peca existente = peca(7L, 3, 5, true);
    given(pecaRepository.findById(7L)).willReturn(Optional.of(existente));
    given(pecaRepository.saveAndFlush(existente)).willReturn(existente);

    PecaResponse resposta = pecaService.atualizar(7L, request("Filtro", "18.50", "25.00", 1), "3");

    assertThat(resposta.estoqueBaixo()).isFalse();
  }

  @Test
  void shouldThrowNotFoundWithoutSavingWhenIdDoesNotExist() {
    given(pecaRepository.findById(99L)).willReturn(Optional.empty());

    assertThatThrownBy(() -> pecaService.atualizar(99L, request("X", "1.00", "1.00", 1), "3"))
        .isInstanceOfSatisfying(
            PecaNaoEncontradaException.class,
            ex -> assertThat(ex.getCodigo()).isEqualTo(CodigoErro.PECA_NAO_ENCONTRADA));

    verify(pecaRepository, never()).saveAndFlush(any());
    verifyNoInteractions(movimentacaoEstoqueService);
  }

  private static Peca peca(Long id, int quantidade, int minimo, boolean ativo) {
    return Peca.builder()
        .id(id)
        .nome("Filtro de oleo")
        .codigo("FO-100")
        .custo(new BigDecimal("18.50"))
        .precoVenda(new BigDecimal("25.00"))
        .quantidadeEstoque(quantidade)
        .estoqueMinimo(minimo)
        .ativo(ativo)
        .build();
  }

  private static PecaAtualizarRequest request(String nome, String custo, String preco, int minimo) {
    return new PecaAtualizarRequest(
        nome, new BigDecimal(custo), new BigDecimal(preco), minimo, null, null, null, null);
  }
}
