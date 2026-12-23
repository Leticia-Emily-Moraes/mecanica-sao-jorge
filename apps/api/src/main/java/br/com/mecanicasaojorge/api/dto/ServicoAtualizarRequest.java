package br.com.mecanicasaojorge.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/**
 * Entrada de edicao de servico (F12). Substituicao completa: os quatro campos sao obrigatorios,
 * inclusive {@code ativo}, que e como se ativa e inativa. O nome e aparado no construtor. A
 * mensagem de cada restricao e a chave i18n do erro (ADR-023); nunca repete o valor enviado.
 */
@Schema(description = "Dados para editar um servico, inclusive ativar ou inativar")
public record ServicoAtualizarRequest(
    @Schema(
            description = "1 a 100 caracteres depois de aparar as pontas",
            example = "Troca de óleo")
        @NotBlank(message = ServicoRequest.NOME_OBRIGATORIO)
        @Size(max = ServicoRequest.NOME_MAX, message = ServicoRequest.NOME_TAMANHO)
        String nome,
    @Schema(description = "Maior que zero, ate 99999999.99, 2 casas decimais", example = "60.00")
        @NotNull(message = ServicoRequest.VALOR_INVALIDO)
        @Positive(message = ServicoRequest.VALOR_INVALIDO)
        @DecimalMax(value = "99999999.99", message = ServicoRequest.VALOR_INVALIDO)
        @Digits(integer = 8, fraction = 2, message = ServicoRequest.VALOR_INVALIDO)
        BigDecimal valorPadraoMaoObra,
    @Schema(description = "Horas decimais, maior que zero, ate 999.99", example = "1.50")
        @NotNull(message = ServicoRequest.TEMPO_INVALIDO)
        @Positive(message = ServicoRequest.TEMPO_INVALIDO)
        @DecimalMax(value = "999.99", message = ServicoRequest.TEMPO_INVALIDO)
        @Digits(integer = 3, fraction = 2, message = ServicoRequest.TEMPO_INVALIDO)
        BigDecimal tempoEstimadoHoras,
    @Schema(description = "false inativa o servico; true reativa", example = "true")
        @NotNull(message = ATIVO_OBRIGATORIO)
        Boolean ativo) {

  static final String ATIVO_OBRIGATORIO = "servico.form.ativo.obrigatorio";

  public ServicoAtualizarRequest {
    nome = AparoUnicode.aparar(nome);
  }

  @Override
  public String toString() {
    return "ServicoAtualizarRequest";
  }
}
