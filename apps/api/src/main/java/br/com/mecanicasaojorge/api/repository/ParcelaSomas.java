package br.com.mecanicasaojorge.api.repository;

import java.math.BigDecimal;

/** Projecao agregada das parcelas: quantidade e somas de previsto e pago. */
public record ParcelaSomas(
    long quantidade,
    BigDecimal previsto,
    BigDecimal pago,
    BigDecimal previstoEmAtraso,
    BigDecimal pagoEmAtraso) {}
