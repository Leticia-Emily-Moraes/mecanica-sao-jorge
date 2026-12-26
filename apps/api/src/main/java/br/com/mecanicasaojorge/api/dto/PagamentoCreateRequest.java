package br.com.mecanicasaojorge.api.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDate;
import tools.jackson.databind.annotation.JsonDeserialize;

/**
 * Entrada do registro de pagamento (F22). O {@link #toString()} nao imprime o conteudo, porque o
 * valor e dado financeiro pessoal.
 */
@Schema(description = "Recebimento de uma parcela")
public record PagamentoCreateRequest(
    @Schema(
            description = "Maior que zero, ate 8 digitos inteiros e 2 casas",
            example = "60.00",
            requiredMode = Schema.RequiredMode.REQUIRED)
        @JsonDeserialize(using = DecimalEstritoOuNuloDeserializer.class)
        @NotNull(message = VALOR_INVALIDO)
        @Positive(message = VALOR_NAO_POSITIVO)
        @Digits(integer = 8, fraction = 2, message = VALOR_CASAS)
        BigDecimal valor,
    @Schema(
            allowableValues = {"DINHEIRO", "PIX", "CARTAO", "BOLETO"},
            example = "PIX",
            requiredMode = Schema.RequiredMode.REQUIRED)
        @JsonAlias("forma_pagamento")
        @JsonDeserialize(using = FormaPagamentoTextoDeserializer.class)
        @NotNull(message = FORMA_OBRIGATORIA)
        @Pattern(regexp = FORMAS_ACEITAS, message = FORMA_INVALIDA)
        String formaPagamento,
    @Schema(
            description = "AAAA-MM-DD, nunca futura; ausente e hoje em America/Sao_Paulo",
            example = "2026-12-24",
            nullable = true)
        @JsonDeserialize(using = DataIsoEstritaDeserializer.class)
        LocalDate data) {

  /** Precisa acompanhar {@code FormaPagamento}; ha teste que percorre o enum. */
  public static final String FORMAS_ACEITAS = "DINHEIRO|PIX|CARTAO|BOLETO";

  public static final String VALOR_INVALIDO = "Informe um valor válido";
  public static final String VALOR_NAO_POSITIVO = "Valor do pagamento deve ser maior que zero";
  public static final String VALOR_CASAS =
      "Valor do pagamento deve ter no máximo 8 dígitos inteiros e 2 casas decimais";
  public static final String FORMA_OBRIGATORIA = "Forma de pagamento é obrigatória";
  public static final String FORMA_INVALIDA = "Forma de pagamento inválida";

  @Override
  public String toString() {
    return "PagamentoCreateRequest";
  }
}
