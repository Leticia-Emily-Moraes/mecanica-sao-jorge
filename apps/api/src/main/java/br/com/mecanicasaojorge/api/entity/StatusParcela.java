package br.com.mecanicasaojorge.api.entity;

/** Status da parcela, calculado em runtime. Nao existe coluna correspondente no banco. */
public enum StatusParcela {
  PENDENTE,
  PARCIAL,
  PAGO,
  ATRASADO
}
