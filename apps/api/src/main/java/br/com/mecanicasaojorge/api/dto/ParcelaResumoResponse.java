package br.com.mecanicasaojorge.api.dto;

import java.math.BigDecimal;

/**
 * Totais das parcelas em aberto. {@code totalEmAtraso} ja esta contido em {@code totalAReceber}.
 */
public record ParcelaResumoResponse(
    BigDecimal totalAReceber, BigDecimal totalEmAtraso, long quantidadeEmAberto) {}
