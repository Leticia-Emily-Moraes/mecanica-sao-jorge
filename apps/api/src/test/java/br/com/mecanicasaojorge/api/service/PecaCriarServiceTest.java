package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

import br.com.mecanicasaojorge.api.dto.PecaRequest;
import br.com.mecanicasaojorge.api.dto.PecaResponse;
import br.com.mecanicasaojorge.api.entity.Peca;
import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import br.com.mecanicasaojorge.api.exception.CodigoErro;
import br.com.mecanicasaojorge.api.exception.PecaCodigoDuplicadoException;
import br.com.mecanicasaojorge.api.mapper.PecaMapperImpl;
import br.com.mecanicasaojorge.api.repository.PecaRepository;
import java.math.BigDecimal;
import org.hibernate.exception.ConstraintViolationException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

/** Criacao de peca (F14, ADR-049 e ADR-050): mapper real, repositorio e movimentacao simulados. */
@ExtendWith(MockitoExtension.class)
class PecaCriarServiceTest {

  @Mock private PecaRepository pecaRepository;
  @Mock private MovimentacaoEstoqueService movimentacaoEstoqueService;

  private PecaService pecaService;

  @BeforeEach
  void setUp() {
    pecaService = new PecaService(pecaRepository, new PecaMapperImpl(), movimentacaoEstoqueService);
  }

  @Test
  void shouldSaveActivePecaWithZeroBalanceAndTrimmedCodeWhenRequestIsValid() {
    given(pecaRepository.existsByCodigo("abc01")).willReturn(false);
    gravaComId(7L);

    PecaResponse resposta = pecaService.criar(request("  abc01  ", 0, 0), "3");

    ArgumentCaptor<Peca> gravada = ArgumentCaptor.forClass(Peca.class);
    verify(pecaRepository).saveAndFlush(gravada.capture());
    assertThat(gravada.getValue().getCodigo()).isEqualTo("abc01");
    assertThat(gravada.getValue().isAtivo()).isTrue();
    assertThat(resposta.id()).isEqualTo(7L);
    assertThat(resposta.codigo()).isEqualTo("abc01");
    assertThat(resposta.ativo()).isTrue();
  }

  @Test
  void shouldAskRepositoryWithTrimmedCodeWhenCodeHasSurroundingSpaces() {
    given(pecaRepository.existsByCodigo("ABC01")).willReturn(true);

    assertThatThrownBy(() -> pecaService.criar(request(" ABC01\t", 5, 1), "3"))
        .isInstanceOf(PecaCodigoDuplicadoException.class);

    verify(pecaRepository).existsByCodigo("ABC01");
  }

  @Test
  void shouldThrowConflictWithoutSavingNorMovingStockWhenCodeAlreadyExists() {
    given(pecaRepository.existsByCodigo("abc01")).willReturn(true);

    assertThatThrownBy(() -> pecaService.criar(request("abc01", 10, 1), "3"))
        .isInstanceOfSatisfying(
            PecaCodigoDuplicadoException.class,
            ex -> {
              assertThat(ex.getCodigo()).isEqualTo(CodigoErro.PECA_CODIGO_DUPLICADO);
              assertThat(ex.getErros())
                  .singleElement()
                  .satisfies(
                      e -> {
                        assertThat(e.campo()).isEqualTo("codigo");
                        assertThat(e.chave()).isEqualTo("peca.form.codigo.duplicado");
                      });
              assertThat(ex.getMessage()).doesNotContain("abc01");
            });

    verify(pecaRepository, never()).saveAndFlush(any());
    verifyNoInteractions(movimentacaoEstoqueService);
  }

  @Test
  void shouldRecordInitialEntryWhenInitialQuantityIsGreaterThanZero() {
    given(pecaRepository.existsByCodigo("abc01")).willReturn(false);
    gravaComId(7L);
    given(movimentacaoEstoqueService.registrar(any(), any(), anyInt(), anyString(), anyLong()))
        .willAnswer(
            inv -> {
              Peca peca = inv.getArgument(0);
              peca.setQuantidadeEstoque(peca.getQuantidadeEstoque() + (int) inv.getArgument(2));
              return null;
            });

    PecaResponse resposta = pecaService.criar(request("abc01", 10, 3), "3");

    verify(movimentacaoEstoqueService)
        .registrar(
            any(Peca.class), eq(TipoMovimentacao.ENTRADA), eq(10), eq("Estoque inicial"), eq(3L));
    assertThat(resposta.quantidadeEstoque()).isEqualTo(10);
    assertThat(resposta.estoqueBaixo()).isFalse();
  }

  @Test
  void shouldNotRecordMovementWhenInitialQuantityIsZero() {
    given(pecaRepository.existsByCodigo("abc01")).willReturn(false);
    gravaComId(7L);

    PecaResponse resposta = pecaService.criar(request("abc01", 0, 0), "3");

    verifyNoInteractions(movimentacaoEstoqueService);
    assertThat(resposta.quantidadeEstoque()).isZero();
    assertThat(resposta.estoqueBaixo()).isTrue();
  }

  @Test
  void shouldAcceptSalePriceBelowCost() {
    given(pecaRepository.existsByCodigo("abc01")).willReturn(false);
    gravaComId(7L);

    PecaResponse resposta =
        pecaService.criar(
            new PecaRequest(
                "Filtro", "abc01", new BigDecimal("50.00"), new BigDecimal("10.00"), 0, 0),
            "3");

    assertThat(resposta.precoVenda()).isEqualByComparingTo("10.00");
    assertThat(resposta.custo()).isEqualByComparingTo("50.00");
  }

  @Test
  void shouldPropagateFailureFromMovementWithoutCatchingItSoTransactionRollsBack() {
    given(pecaRepository.existsByCodigo("abc01")).willReturn(false);
    gravaComId(7L);
    given(movimentacaoEstoqueService.registrar(any(), any(), anyInt(), anyString(), anyLong()))
        .willThrow(new IllegalStateException("falha ao gravar"));

    assertThatThrownBy(() -> pecaService.criar(request("abc01", 10, 1), "3"))
        .isInstanceOf(IllegalStateException.class)
        .hasMessage("falha ao gravar");
  }

  @Test
  void shouldTranslateUniqueIndexViolationToConflictWithoutLeakingCause() {
    given(pecaRepository.existsByCodigo("abc01")).willReturn(false);
    given(pecaRepository.saveAndFlush(any(Peca.class)))
        .willThrow(
            violacao("uq_pecas_codigo", "Duplicate entry 'abc01' for key 'pecas.uq_pecas_codigo'"));

    assertThatThrownBy(() -> pecaService.criar(request("abc01", 10, 1), "3"))
        .isInstanceOfSatisfying(
            PecaCodigoDuplicadoException.class,
            ex -> {
              assertThat(ex.getCause()).isNull();
              assertThat(ex.getMessage()).doesNotContain("abc01");
            });

    verifyNoInteractions(movimentacaoEstoqueService);
  }

  @Test
  void shouldRethrowOtherIntegrityViolationsUntranslated() {
    given(pecaRepository.existsByCodigo("abc01")).willReturn(false);
    given(pecaRepository.saveAndFlush(any(Peca.class)))
        .willThrow(violacao("ck_pecas_nome_preenchido", "Check constraint violated"));

    assertThatThrownBy(() -> pecaService.criar(request("abc01", 10, 1), "3"))
        .isInstanceOf(DataIntegrityViolationException.class);
  }

  private void gravaComId(long id) {
    given(pecaRepository.saveAndFlush(any(Peca.class)))
        .willAnswer(
            inv -> {
              Peca p = inv.getArgument(0);
              p.setId(id);
              return p;
            });
  }

  private static PecaRequest request(String codigo, int quantidadeInicial, int estoqueMinimo) {
    return new PecaRequest(
        "Filtro de óleo",
        codigo,
        new BigDecimal("18.50"),
        new BigDecimal("25.00"),
        quantidadeInicial,
        estoqueMinimo);
  }

  private static DataIntegrityViolationException violacao(String restricao, String mensagem) {
    return new DataIntegrityViolationException(
        "erro", new ConstraintViolationException(mensagem, null, restricao));
  }
}
