package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import br.com.mecanicasaojorge.api.dto.ServicoAtualizarRequest;
import br.com.mecanicasaojorge.api.dto.ServicoResponse;
import br.com.mecanicasaojorge.api.entity.Servico;
import br.com.mecanicasaojorge.api.exception.ServicoNaoEncontradoException;
import br.com.mecanicasaojorge.api.exception.ServicoNomeDuplicadoException;
import br.com.mecanicasaojorge.api.mapper.ServicoMapperImpl;
import br.com.mecanicasaojorge.api.repository.ServicoRepository;
import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import java.math.BigDecimal;
import java.util.Optional;
import org.hibernate.exception.ConstraintViolationException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;

/** Edicao de servico (F12): mapper real, repositorio simulado. */
@ExtendWith(MockitoExtension.class)
class ServicoAtualizarServiceTest {

  private static final BigDecimal VALOR = new BigDecimal("75.50");
  private static final BigDecimal TEMPO = new BigDecimal("2.00");

  @Mock private ServicoRepository servicoRepository;

  private ServicoService servicoService;
  private ListAppender<ILoggingEvent> logs;
  private Logger logger;

  @BeforeEach
  void setUp() {
    servicoService = new ServicoService(servicoRepository, new ServicoMapperImpl());
    logger = (Logger) LoggerFactory.getLogger(ServicoService.class);
    logs = new ListAppender<>();
    logs.start();
    logger.addAppender(logs);
  }

  @AfterEach
  void tearDown() {
    logger.detachAppender(logs);
  }

  @Test
  void shouldSaveTrimmedNameAndNewValuesWhenServiceExistsAndNameIsFree() {
    given(servicoRepository.findById(5L)).willReturn(Optional.of(existente(5L, true)));
    given(servicoRepository.existsByNomeAndIdNot("Troca de óleo", 5L)).willReturn(false);
    given(servicoRepository.saveAndFlush(any(Servico.class))).willAnswer(i -> i.getArgument(0));

    ServicoResponse resposta =
        servicoService.atualizar(
            5L, new ServicoAtualizarRequest("  Troca de óleo ", VALOR, TEMPO, true), "3");

    ArgumentCaptor<Servico> gravado = ArgumentCaptor.forClass(Servico.class);
    verify(servicoRepository).saveAndFlush(gravado.capture());
    assertThat(gravado.getValue().getNome()).isEqualTo("Troca de óleo");
    assertThat(gravado.getValue().getValorPadraoMaoObra()).isEqualByComparingTo("75.50");
    assertThat(resposta.id()).isEqualTo(5L);
    assertThat(resposta.ativo()).isTrue();
  }

  @Test
  void shouldInactivateWhenActiveIsFalse() {
    given(servicoRepository.findById(5L)).willReturn(Optional.of(existente(5L, true)));
    given(servicoRepository.existsByNomeAndIdNot("Antigo", 5L)).willReturn(false);
    given(servicoRepository.saveAndFlush(any(Servico.class))).willAnswer(i -> i.getArgument(0));

    ServicoResponse resposta =
        servicoService.atualizar(
            5L, new ServicoAtualizarRequest("Antigo", VALOR, TEMPO, false), "3");

    assertThat(resposta.ativo()).isFalse();
  }

  @Test
  void shouldThrowNotFoundWithoutSavingWhenIdDoesNotExist() {
    given(servicoRepository.findById(99L)).willReturn(Optional.empty());

    assertThatThrownBy(
            () ->
                servicoService.atualizar(
                    99L, new ServicoAtualizarRequest("X", VALOR, TEMPO, true), "3"))
        .isInstanceOf(ServicoNaoEncontradoException.class);

    verify(servicoRepository, never()).saveAndFlush(any(Servico.class));
  }

  @Test
  void shouldThrowDuplicateWithoutSavingAndLogEditEventWhenAnotherServiceHasTheName() {
    given(servicoRepository.findById(5L)).willReturn(Optional.of(existente(5L, true)));
    given(servicoRepository.existsByNomeAndIdNot("troca de oleo", 5L)).willReturn(true);

    assertThatThrownBy(
            () ->
                servicoService.atualizar(
                    5L, new ServicoAtualizarRequest("troca de oleo", VALOR, TEMPO, true), "3"))
        .isInstanceOf(ServicoNomeDuplicadoException.class)
        .hasMessageNotContaining("troca");

    verify(servicoRepository, never()).saveAndFlush(any(Servico.class));
    assertThat(mensagensDeLog())
        .contains("servicos.editar.conflito servicoId=5 campo=nome usuarioId=3");
  }

  @Test
  void shouldTranslateUniqueIndexViolationToDuplicateWithoutCauseWhenRaceHappens() {
    given(servicoRepository.findById(5L)).willReturn(Optional.of(existente(5L, true)));
    given(servicoRepository.existsByNomeAndIdNot("Balanceamento", 5L)).willReturn(false);
    ConstraintViolationException causa =
        new ConstraintViolationException(
            "Duplicate entry 'Balanceamento' for key 'servicos.uk_servicos_nome'",
            new java.sql.SQLException("x", "23000", 1062),
            "servicos.uk_servicos_nome");
    given(servicoRepository.saveAndFlush(any(Servico.class)))
        .willThrow(new DataIntegrityViolationException("x", causa));

    assertThatThrownBy(
            () ->
                servicoService.atualizar(
                    5L, new ServicoAtualizarRequest("Balanceamento", VALOR, TEMPO, true), "3"))
        .isInstanceOf(ServicoNomeDuplicadoException.class)
        .hasNoCause()
        .hasMessageNotContaining("Balanceamento");
    assertThat(mensagensDeLog())
        .contains("servicos.editar.conflito servicoId=5 campo=nome usuarioId=3");
  }

  @Test
  void shouldRethrowOriginalErrorWhenAnotherConstraintIsViolated() {
    given(servicoRepository.findById(5L)).willReturn(Optional.of(existente(5L, true)));
    given(servicoRepository.existsByNomeAndIdNot("Alinhamento", 5L)).willReturn(false);
    ConstraintViolationException causa =
        new ConstraintViolationException(
            "x",
            new java.sql.SQLException("x", "HY000", 3819),
            "ck_servicos_nome_sem_espaco_nas_pontas");
    DataIntegrityViolationException original = new DataIntegrityViolationException("x", causa);
    given(servicoRepository.saveAndFlush(any(Servico.class))).willThrow(original);

    assertThatThrownBy(
            () ->
                servicoService.atualizar(
                    5L, new ServicoAtualizarRequest("Alinhamento", VALOR, TEMPO, true), "3"))
        .isSameAs(original);
  }

  @Test
  void shouldLogOnlyServiceIdActiveFlagAndUserWhenEditSucceeds() {
    given(servicoRepository.findById(5L)).willReturn(Optional.of(existente(5L, true)));
    given(servicoRepository.existsByNomeAndIdNot("Segredo comercial", 5L)).willReturn(false);
    given(servicoRepository.saveAndFlush(any(Servico.class))).willAnswer(i -> i.getArgument(0));

    servicoService.atualizar(
        5L, new ServicoAtualizarRequest("Segredo comercial", VALOR, TEMPO, true), "3");

    assertThat(mensagensDeLog())
        .containsExactly("servicos.editar servicoId=5 ativo=true usuarioId=3");
  }

  private java.util.List<String> mensagensDeLog() {
    return logs.list.stream().map(ILoggingEvent::getFormattedMessage).toList();
  }

  private static Servico existente(long id, boolean ativo) {
    return Servico.builder()
        .id(id)
        .nome("Troca de óleo")
        .valorPadraoMaoObra(new BigDecimal("60.00"))
        .tempoEstimadoHoras(new BigDecimal("1.50"))
        .ativo(ativo)
        .build();
  }
}
