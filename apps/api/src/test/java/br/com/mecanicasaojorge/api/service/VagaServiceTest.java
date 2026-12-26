package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.mecanicasaojorge.api.dto.OcupacaoVagaRequest;
import br.com.mecanicasaojorge.api.dto.VagaResponse;
import br.com.mecanicasaojorge.api.entity.Vaga;
import br.com.mecanicasaojorge.api.entity.Veiculo;
import br.com.mecanicasaojorge.api.exception.VagaNaoEncontradaException;
import br.com.mecanicasaojorge.api.exception.VagaOcupadaException;
import br.com.mecanicasaojorge.api.exception.VeiculoEmOutraVagaException;
import br.com.mecanicasaojorge.api.exception.VeiculoNaoEncontradoException;
import br.com.mecanicasaojorge.api.mapper.VagaMapper;
import br.com.mecanicasaojorge.api.repository.VagaRepository;
import br.com.mecanicasaojorge.api.repository.VeiculoRepository;
import java.sql.SQLException;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import org.hibernate.exception.ConstraintViolationException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mapstruct.factory.Mappers;
import org.springframework.dao.DataIntegrityViolationException;

class VagaServiceTest {

  private static final Instant AGORA = Instant.parse("2026-12-25T12:30:00.123456789Z");
  private static final Instant AGORA_EM_MICROS = Instant.parse("2026-12-25T12:30:00.123456Z");

  private final VagaRepository vagaRepository = mock(VagaRepository.class);
  private final VeiculoRepository veiculoRepository = mock(VeiculoRepository.class);
  private final VagaService service =
      new VagaService(
          vagaRepository,
          veiculoRepository,
          Mappers.getMapper(VagaMapper.class),
          Clock.fixed(AGORA, ZoneOffset.UTC));

  private final Vaga vaga = new Vaga(1L, 1);

  @BeforeEach
  void setUp() {
    when(vagaRepository.findByIdParaAtualizar(1L)).thenReturn(Optional.of(vaga));
    when(veiculoRepository.findById(10L)).thenReturn(Optional.of(veiculo(10L)));
  }

  @Test
  void shouldOccupyWithServerInstantWhenSpotIsFree() {
    VagaResponse resposta = service.ocupar(1L, new OcupacaoVagaRequest(10L), "1");

    assertThat(resposta.ocupadaDesde()).isEqualTo(AGORA_EM_MICROS);
    assertThat(resposta.veiculo().id()).isEqualTo(10L);
    verify(vagaRepository).saveAndFlush(vaga);
  }

  @Test
  void shouldKeepOriginalInstantWhenSameVehicleRepeats() {
    Instant entrada = AGORA.minusSeconds(3600);
    vaga.ocupar(veiculo(10L), entrada);

    VagaResponse resposta = service.ocupar(1L, new OcupacaoVagaRequest(10L), "1");

    assertThat(resposta.ocupadaDesde()).isEqualTo(entrada);
    verify(vagaRepository, never()).saveAndFlush(any());
  }

  @Test
  void shouldThrowConflictAndKeepOccupantWhenSpotHasAnotherVehicle() {
    Instant entrada = AGORA.minusSeconds(3600);
    vaga.ocupar(veiculo(20L), entrada);

    assertThatThrownBy(() -> service.ocupar(1L, new OcupacaoVagaRequest(10L), "1"))
        .isInstanceOf(VagaOcupadaException.class);
    assertThat(vaga.getVeiculo().getId()).isEqualTo(20L);
    assertThat(vaga.getOcupadaEm()).isEqualTo(entrada);
  }

  @Test
  void shouldThrowConflictWhenVehicleIndexIsViolated() {
    when(vagaRepository.saveAndFlush(vaga)).thenThrow(violacao("vagas.uk_vagas_veiculo"));

    assertThatThrownBy(() -> service.ocupar(1L, new OcupacaoVagaRequest(10L), "1"))
        .isInstanceOf(VeiculoEmOutraVagaException.class);
  }

  @Test
  void shouldRethrowWhenAnotherConstraintIsViolated() {
    when(vagaRepository.saveAndFlush(vaga)).thenThrow(violacao("vagas.fk_vagas_veiculo"));

    assertThatThrownBy(() -> service.ocupar(1L, new OcupacaoVagaRequest(10L), "1"))
        .isInstanceOf(DataIntegrityViolationException.class);
  }

  @Test
  void shouldThrowNotFoundWhenSpotDoesNotExist() {
    assertThatThrownBy(() -> service.ocupar(9L, new OcupacaoVagaRequest(10L), "1"))
        .isInstanceOf(VagaNaoEncontradaException.class);
    assertThatThrownBy(() -> service.liberar(9L, "1"))
        .isInstanceOf(VagaNaoEncontradaException.class);
  }

  @Test
  void shouldThrowNotFoundWhenVehicleDoesNotExist() {
    assertThatThrownBy(() -> service.ocupar(1L, new OcupacaoVagaRequest(99L), "1"))
        .isInstanceOf(VeiculoNaoEncontradoException.class);
    assertThat(vaga.getVeiculo()).isNull();
  }

  @Test
  void shouldClearVehicleAndInstantWhenReleasing() {
    vaga.ocupar(veiculo(10L), AGORA);

    service.liberar(1L, "1");

    assertThat(vaga.getVeiculo()).isNull();
    assertThat(vaga.getOcupadaEm()).isNull();
  }

  private static Veiculo veiculo(Long id) {
    return Veiculo.builder().id(id).modelo("Uno").placa("ABC1D23").build();
  }

  private static DataIntegrityViolationException violacao(String indice) {
    return new DataIntegrityViolationException(
        "violacao", new ConstraintViolationException("violacao", new SQLException(), indice));
  }
}
