package br.com.mecanicasaojorge.api.dto;

import java.math.BigDecimal;

/** Item de servico da OS; {@code valorCobrado} e o valor congelado na inclusao. */
public record ItemServicoResponse(
    Long id,
    Long servicoId,
    String nome,
    BigDecimal valorCobrado,
    int quantidade,
    BigDecimal subtotal) {}
