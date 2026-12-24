package br.com.mecanicasaojorge.api.entity;

/**
 * Status da ordem de servico (ADR-006: persistido como STRING, sem CHECK no banco). As transicoes
 * validas sao da F20; aqui so fica quais status aceitam mudanca de itens e desconto.
 */
public enum StatusOS {
  ABERTA,
  EM_ANALISE,
  AGUARDANDO_PECA,
  EM_ANDAMENTO,
  FINALIZADA,
  ENTREGUE,
  CANCELADA;

  /** Itens e desconto so mudam enquanto a OS esta em andamento (F19, premissa 5). */
  public boolean permiteAlteracao() {
    return switch (this) {
      case ABERTA, EM_ANALISE, AGUARDANDO_PECA, EM_ANDAMENTO -> true;
      case FINALIZADA, ENTREGUE, CANCELADA -> false;
    };
  }
}
