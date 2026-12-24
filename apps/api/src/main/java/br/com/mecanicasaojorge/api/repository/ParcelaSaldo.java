package br.com.mecanicasaojorge.api.repository;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Projecao de leitura da parcela com a soma dos pagamentos. So o nome identifica o cliente. */
public record ParcelaSaldo(
    Long id,
    Long ordemServicoId,
    String clienteNome,
    int numeroParcela,
    int totalParcelas,
    LocalDate vencimento,
    BigDecimal valorPrevisto,
    BigDecimal valorPago) {}
