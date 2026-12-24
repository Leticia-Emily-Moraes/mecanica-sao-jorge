package br.com.mecanicasaojorge.api.dto;

import java.math.BigDecimal;

/** Item de peca da OS, sem custo nem saldo da peca. */
public record ItemPecaResponse(
    Long id,
    Long pecaId,
    String nome,
    String codigo,
    BigDecimal valorUnitarioCobrado,
    int quantidade,
    BigDecimal subtotal) {}
