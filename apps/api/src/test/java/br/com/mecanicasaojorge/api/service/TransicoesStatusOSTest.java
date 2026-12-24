package br.com.mecanicasaojorge.api.service;

import static br.com.mecanicasaojorge.api.entity.StatusOS.ABERTA;
import static br.com.mecanicasaojorge.api.entity.StatusOS.AGUARDANDO_PECA;
import static br.com.mecanicasaojorge.api.entity.StatusOS.CANCELADA;
import static br.com.mecanicasaojorge.api.entity.StatusOS.EM_ANALISE;
import static br.com.mecanicasaojorge.api.entity.StatusOS.EM_ANDAMENTO;
import static br.com.mecanicasaojorge.api.entity.StatusOS.ENTREGUE;
import static br.com.mecanicasaojorge.api.entity.StatusOS.FINALIZADA;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import br.com.mecanicasaojorge.api.entity.StatusOS;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.MethodSource;

/** A matriz esperada e escrita aqui, sem ler o mapa de producao (US-OS-STS-10). */
class TransicoesStatusOSTest {

  private static final List<String> ACEITAS =
      List.of(
          "ABERTA>EM_ANALISE",
          "ABERTA>CANCELADA",
          "EM_ANALISE>AGUARDANDO_PECA",
          "EM_ANALISE>EM_ANDAMENTO",
          "EM_ANALISE>CANCELADA",
          "AGUARDANDO_PECA>EM_ANDAMENTO",
          "AGUARDANDO_PECA>CANCELADA",
          "EM_ANDAMENTO>AGUARDANDO_PECA",
          "EM_ANDAMENTO>FINALIZADA",
          "EM_ANDAMENTO>CANCELADA",
          "FINALIZADA>ENTREGUE");

  static Stream<Arguments> pares() {
    return Stream.of(StatusOS.values())
        .flatMap(
            origem ->
                Stream.of(StatusOS.values()).map(destino -> Arguments.of(origem, destino)));
  }

  @ParameterizedTest(name = "{0} -> {1}")
  @MethodSource("pares")
  void shouldAcceptOnlyMatrixPairsWhenAllPairsAreTried(StatusOS origem, StatusOS destino) {
    assertThat(TransicoesStatusOS.permite(origem, destino))
        .isEqualTo(ACEITAS.contains(origem + ">" + destino));
  }

  @Test
  void shouldListDestinationsInEnumOrderWhenStatusIsAsked() {
    assertThat(TransicoesStatusOS.permitidas(EM_ANALISE))
        .containsExactly(AGUARDANDO_PECA, EM_ANDAMENTO, CANCELADA);
    assertThat(TransicoesStatusOS.permitidas(ABERTA)).containsExactly(EM_ANALISE, CANCELADA);
    assertThat(TransicoesStatusOS.permitidas(FINALIZADA)).containsExactly(ENTREGUE);
    assertThat(TransicoesStatusOS.permitidas(ENTREGUE)).isEmpty();
    assertThat(TransicoesStatusOS.permitidas(CANCELADA)).isEmpty();
  }

  @Test
  void shouldRefuseChangeWhenCallerTriesToMutateMatrix() {
    assertThatThrownBy(() -> TransicoesStatusOS.permitidas(ENTREGUE).add(ABERTA))
        .isInstanceOf(UnsupportedOperationException.class);
  }

  @ParameterizedTest
  @EnumSource(StatusOS.class)
  void shouldAllowCancelOnlyWhenItemsAreStillEditable(StatusOS status) {
    assertThat(TransicoesStatusOS.permite(status, CANCELADA)).isEqualTo(status.permiteAlteracao());
  }

  @Test
  void shouldKeepAguardandoPecaReversibleWhenWorkIsRunning() {
    assertThat(TransicoesStatusOS.permite(EM_ANDAMENTO, AGUARDANDO_PECA)).isTrue();
    assertThat(TransicoesStatusOS.permite(AGUARDANDO_PECA, EM_ANDAMENTO)).isTrue();
  }
}
