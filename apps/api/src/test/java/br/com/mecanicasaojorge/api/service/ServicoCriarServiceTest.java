package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import br.com.mecanicasaojorge.api.dto.ServicoRequest;
import br.com.mecanicasaojorge.api.dto.ServicoResponse;
import br.com.mecanicasaojorge.api.entity.Servico;
import br.com.mecanicasaojorge.api.exception.CodigoErro;
import br.com.mecanicasaojorge.api.exception.ServicoNomeDuplicadoException;
import br.com.mecanicasaojorge.api.mapper.ServicoMapperImpl;
import br.com.mecanicasaojorge.api.repository.ServicoRepository;
import java.math.BigDecimal;
import org.hibernate.exception.ConstraintViolationException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

/** Criacao de servico (F11, ADR-048): mapper real, repositorio simulado. */
@ExtendWith(MockitoExtension.class)
class ServicoCriarServiceTest {

  private static final BigDecimal VALOR = new BigDecimal("60.00");
  private static final BigDecimal TEMPO = new BigDecimal("1.50");

  @Mock private ServicoRepository servicoRepository;

  private ServicoService servicoService;

  @BeforeEach
  void setUp() {
    servicoService = new ServicoService(servicoRepository, new ServicoMapperImpl());
  }

  @Test
  void shouldSaveActiveServiceWithTrimmedNameWhenRequestIsValid() {
    given(servicoRepository.existsByNome("Troca de óleo")).willReturn(false);
    given(servicoRepository.saveAndFlush(any(Servico.class)))
        .willAnswer(
            inv -> {
              Servico s = inv.getArgument(0);
              s.setId(7L);
              return s;
            });

    ServicoResponse resposta =
        servicoService.criar(new ServicoRequest("  Troca de óleo  ", VALOR, TEMPO), "3");

    ArgumentCaptor<Servico> gravado = ArgumentCaptor.forClass(Servico.class);
    verify(servicoRepository).saveAndFlush(gravado.capture());
    assertThat(gravado.getValue().getNome()).isEqualTo("Troca de óleo");
    assertThat(gravado.getValue().isAtivo()).isTrue();
    assertThat(resposta.id()).isEqualTo(7L);
    assertThat(resposta.ativo()).isTrue();
    assertThat(resposta.valorPadraoMaoObra()).isEqualByComparingTo("60.00");
    assertThat(resposta.tempoEstimadoHoras()).isEqualByComparingTo("1.50");
  }

  @Test
  void shouldAskRepositoryWithTrimmedNameWhenNameHasSurroundingSpaces() {
    given(servicoRepository.existsByNome("Freio")).willReturn(true);

    assertThatThrownBy(
            () -> servicoService.criar(new ServicoRequest(" Freio\t", VALOR, TEMPO), "3"))
        .isInstanceOf(ServicoNomeDuplicadoException.class);

    verify(servicoRepository).existsByNome("Freio");
  }

  @Test
  void shouldThrowDuplicateWithoutSavingWhenNameExistsIgnoringCaseAndAccent() {
    given(servicoRepository.existsByNome("troca de oleo")).willReturn(true);

    assertThatThrownBy(
            () -> servicoService.criar(new ServicoRequest("troca de oleo", VALOR, TEMPO), "3"))
        .isInstanceOfSatisfying(
            ServicoNomeDuplicadoException.class,
            ex -> {
              assertThat(ex.getCodigo()).isEqualTo(CodigoErro.SERVICO_NOME_DUPLICADO);
              assertThat(ex.getErros()).hasSize(1);
              assertThat(ex.getErros().get(0).campo()).isEqualTo("nome");
              assertThat(ex.getMessage()).doesNotContain("troca");
            });

    verify(servicoRepository, never()).saveAndFlush(any(Servico.class));
  }

  @Test
  void shouldThrowDuplicateWithoutCauseWhenUniqueIndexIsViolatedOnRace() {
    given(servicoRepository.existsByNome("Balanceamento")).willReturn(false);
    ConstraintViolationException causa =
        new ConstraintViolationException(
            "Duplicate entry 'Balanceamento' for key 'servicos.uk_servicos_nome'",
            new java.sql.SQLException("x", "23000", 1062),
            "servicos.uk_servicos_nome");
    given(servicoRepository.saveAndFlush(any(Servico.class)))
        .willThrow(new DataIntegrityViolationException("x", causa));

    assertThatThrownBy(
            () -> servicoService.criar(new ServicoRequest("Balanceamento", VALOR, TEMPO), "3"))
        .isInstanceOf(ServicoNomeDuplicadoException.class)
        .hasNoCause()
        .hasMessageNotContaining("Balanceamento");
  }

  @Test
  void shouldRethrowOriginalErrorWhenAnotherConstraintIsViolated() {
    given(servicoRepository.existsByNome("Alinhamento")).willReturn(false);
    ConstraintViolationException causa =
        new ConstraintViolationException(
            "x",
            new java.sql.SQLException("x", "HY000", 3819),
            "ck_servicos_nome_sem_espaco_nas_pontas");
    DataIntegrityViolationException original = new DataIntegrityViolationException("x", causa);
    given(servicoRepository.saveAndFlush(any(Servico.class))).willThrow(original);

    assertThatThrownBy(
            () -> servicoService.criar(new ServicoRequest("Alinhamento", VALOR, TEMPO), "3"))
        .isSameAs(original);
  }

  @Test
  void shouldAcceptNameWith100CharactersAfterTrim() {
    String nome = "a".repeat(100);
    given(servicoRepository.existsByNome(nome)).willReturn(false);
    given(servicoRepository.saveAndFlush(any(Servico.class))).willAnswer(i -> i.getArgument(0));

    ServicoResponse resposta =
        servicoService.criar(new ServicoRequest(" " + nome + " ", VALOR, TEMPO), "3");

    assertThat(resposta.nome()).hasSize(100);
  }
}
