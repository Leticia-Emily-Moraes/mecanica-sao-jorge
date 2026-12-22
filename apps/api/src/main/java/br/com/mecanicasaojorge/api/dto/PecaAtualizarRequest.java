package br.com.mecanicasaojorge.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import tools.jackson.databind.annotation.JsonDeserialize;

/**
 * Entrada de edicao de peca (F15). Declara so os quatro campos editaveis: {@code quantidade},
 * {@code codigo}, {@code ativo} e {@code id}, se vierem no corpo, sao ignorados porque o record nao
 * os tem. As regras e as chaves i18n sao as da criacao ({@link PecaRequest}). O nome e aparado no
 * construtor. O {@link #toString()} nao imprime o conteudo.
 */
@Schema(description = "Dados para editar uma peca; quantidade e codigo, se enviados, sao ignorados")
public record PecaAtualizarRequest(
    @Schema(
            description = "1 a 120 caracteres depois de aparar as pontas",
            example = "Filtro de óleo")
        @NotBlank(message = PecaRequest.NOME_OBRIGATORIO)
        @Size(max = PecaRequest.NOME_MAX, message = PecaRequest.NOME_TAMANHO)
        @JsonDeserialize(using = TextoEstritoOuNuloDeserializer.class)
        String nome,
    @Schema(
            description = "Custo: maior que zero, ate 99999999.99, no maximo 2 casas decimais",
            example = "18.50")
        @NotNull(message = PecaRequest.CUSTO_INVALIDO)
        @Positive(message = PecaRequest.CUSTO_INVALIDO)
        @DecimalMax(value = PecaRequest.VALOR_MAXIMO, message = PecaRequest.CUSTO_INVALIDO)
        @Digits(integer = 8, fraction = 2, message = PecaRequest.CUSTO_INVALIDO)
        @JsonDeserialize(using = DecimalEstritoOuNuloDeserializer.class)
        BigDecimal custo,
    @Schema(
            description =
                "Preco de venda: maior que zero, ate 99999999.99, no maximo 2 casas "
                    + "decimais; pode ficar abaixo do custo",
            example = "25.00")
        @NotNull(message = PecaRequest.PRECO_VENDA_INVALIDO)
        @Positive(message = PecaRequest.PRECO_VENDA_INVALIDO)
        @DecimalMax(value = PecaRequest.VALOR_MAXIMO, message = PecaRequest.PRECO_VENDA_INVALIDO)
        @Digits(integer = 8, fraction = 2, message = PecaRequest.PRECO_VENDA_INVALIDO)
        @JsonDeserialize(using = DecimalEstritoOuNuloDeserializer.class)
        BigDecimal precoVenda,
    @Schema(description = "Estoque minimo, inteiro maior ou igual a zero", example = "5")
        @NotNull(message = PecaRequest.ESTOQUE_MINIMO_INVALIDO)
        @PositiveOrZero(message = PecaRequest.ESTOQUE_MINIMO_INVALIDO)
        @JsonDeserialize(using = InteiroEstritoOuNuloDeserializer.class)
        Integer estoqueMinimo) {

  public PecaAtualizarRequest {
    nome = AparoUnicode.aparar(nome);
  }

  @Override
  public String toString() {
    return "PecaAtualizarRequest";
  }
}
