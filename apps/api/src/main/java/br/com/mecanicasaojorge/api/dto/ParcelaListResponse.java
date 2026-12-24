package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.StatusParcela;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDate;

/** Item da lista de parcelas. Do cliente, so o nome: sem CPF, telefone nem email. */
@Schema(description = "Parcela com o status calculado na leitura")
public record ParcelaListResponse(
    @Schema(example = "10") Long id,
    @Schema(example = "4") Long ordemServicoId,
    @Schema(example = "Maria Ficticia") String clienteNome,
    @Schema(example = "1") int numeroParcela,
    @Schema(example = "3") int totalParcelas,
    @Schema(example = "2026-11-10") LocalDate vencimento,
    @Schema(example = "300.00") BigDecimal valorPrevisto,
    @Schema(example = "100.00") BigDecimal valorPago,
    @Schema(example = "200.00") BigDecimal saldo,
    @Schema(example = "PARCIAL") StatusParcela status) {}
