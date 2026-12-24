package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.entity.StatusOS;
import java.util.Collections;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

/**
 * Matriz unica de transicoes de status da OS (ADR-061). O PATCH e o GET consultam so esta classe.
 * Mesmo status de origem e destino nunca aparece no mapa.
 */
public final class TransicoesStatusOS {

  private static final Map<StatusOS, Set<StatusOS>> MATRIZ = montar();

  private TransicoesStatusOS() {}

  /** Destinos possiveis, na ordem de declaracao do enum; vazio nos status finais. */
  public static Set<StatusOS> permitidas(StatusOS origem) {
    return MATRIZ.get(origem);
  }

  public static boolean permite(StatusOS origem, StatusOS destino) {
    return permitidas(origem).contains(destino);
  }

  private static Map<StatusOS, Set<StatusOS>> montar() {
    Map<StatusOS, Set<StatusOS>> matriz = new EnumMap<>(StatusOS.class);
    for (StatusOS origem : StatusOS.values()) {
      matriz.put(origem, Collections.unmodifiableSet(destinos(origem)));
    }
    return matriz;
  }

  /** Switch exaustivo: um status novo no enum nao compila sem declarar os destinos. */
  private static EnumSet<StatusOS> destinos(StatusOS origem) {
    return switch (origem) {
      case ABERTA -> EnumSet.of(StatusOS.EM_ANALISE, StatusOS.CANCELADA);
      case EM_ANALISE ->
          EnumSet.of(StatusOS.AGUARDANDO_PECA, StatusOS.EM_ANDAMENTO, StatusOS.CANCELADA);
      case AGUARDANDO_PECA -> EnumSet.of(StatusOS.EM_ANDAMENTO, StatusOS.CANCELADA);
      case EM_ANDAMENTO ->
          EnumSet.of(StatusOS.AGUARDANDO_PECA, StatusOS.FINALIZADA, StatusOS.CANCELADA);
      case FINALIZADA -> EnumSet.of(StatusOS.ENTREGUE);
      case ENTREGUE, CANCELADA -> EnumSet.noneOf(StatusOS.class);
    };
  }
}
