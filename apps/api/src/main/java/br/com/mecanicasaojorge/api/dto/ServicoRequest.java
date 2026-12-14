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
 * Entrada de criacao de servico (F11, ADR-048). Nao tem {@code ativo} nem {@code id}: se vierem no
 * corpo, sao ignorados e o servico nasce ativo. O nome e aparado no construtor, antes do Bean
 * Validation, para o limite e a unicidade valerem sobre o mesmo valor. A mensagem de cada restricao
 * e a chave i18n do erro (ADR-023); nunca repete o valor enviado. O {@link #toString()} nao imprime
 * o conteudo.
 */
@Schema(description = "Dados para cadastrar um servico")
public record ServicoRequest(
    @Schema(
            description =
                "1 a 100 caracteres depois de aparar as pontas; unico entre ativos e "
                    + "inativos, sem diferenciar caixa nem acento",
            example = "Troca de óleo")
        @NotBlank(message = NOME_OBRIGATORIO)
        @Size(max = NOME_MAX, message = NOME_TAMANHO)
        String nome,
    @Schema(
            description =
                "Valor padrao da mao de obra: maior que zero, ate 99999999.99, "
                    + "no maximo 2 casas decimais",
            example = "60.00")
        @NotNull(message = VALOR_INVALIDO)
        @Positive(message = VALOR_INVALIDO)
        @DecimalMax(value = "99999999.99", message = VALOR_INVALIDO)
        @Digits(integer = 8, fraction = 2, message = VALOR_INVALIDO)
        BigDecimal valorPadraoMaoObra,
    @Schema(
            description =
                "Tempo estimado em horas decimais: maior que zero, ate 999.99, "
                    + "no maximo 2 casas decimais (1.5 = 90 minutos)",
            example = "1.50")
        @NotNull(message = TEMPO_INVALIDO)
        @Positive(message = TEMPO_INVALIDO)
        @DecimalMax(value = "999.99", message = TEMPO_INVALIDO)
        @Digits(integer = 3, fraction = 2, message = TEMPO_INVALIDO)
        BigDecimal tempoEstimadoHoras) {

  public static final int NOME_MAX = 100;

  static final String NOME_OBRIGATORIO = "servico.form.nome.obrigatorio";
  static final String NOME_TAMANHO = "servico.form.nome.tamanho";
  static final String VALOR_INVALIDO = "servico.form.valorPadraoMaoObra.invalido";
  static final String TEMPO_INVALIDO = "servico.form.tempoEstimadoHoras.invalido";

  public ServicoRequest {
    nome = AparoUnicode.aparar(nome);
  }

  @Override
  public String toString() {
    return "ServicoRequest";
  }
}
