package br.com.mecanicasaojorge.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Null;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.annotation.JsonDeserialize;

/**
 * Entrada de edicao de peca (F15). Os quatro campos editaveis sao nome, custo, precoVenda e
 * estoqueMinimo. {@code codigo}, {@code quantidade}, {@code quantidadeEstoque} e {@code
 * quantidadeInicial} existem so para rejeitar: qualquer valor, inclusive {@code null} explicito
 * (Jackson 3 entrega {@code NullNode} para {@code JsonNode}), viola {@code @Null} e responde 400
 * com a chave {@code peca.form.<campo>.naoEditavel} (ADR-055, DC3). Outros campos desconhecidos
 * ({@code id}, {@code ativo}) seguem ignorados. As regras e as chaves dos demais campos sao as da
 * criacao ({@link PecaRequest}). O nome e aparado no construtor. O {@link #toString()} nao imprime
 * o conteudo.
 */
@Schema(description = "Dados para editar uma peca; codigo e quantidade nao sao editaveis (400)")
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
        Integer estoqueMinimo,
    @Schema(hidden = true) @Null(message = CODIGO_NAO_EDITAVEL) JsonNode codigo,
    @Schema(hidden = true) @Null(message = QUANTIDADE_NAO_EDITAVEL) JsonNode quantidade,
    @Schema(hidden = true) @Null(message = QUANTIDADE_ESTOQUE_NAO_EDITAVEL)
        JsonNode quantidadeEstoque,
    @Schema(hidden = true) @Null(message = QUANTIDADE_INICIAL_NAO_EDITAVEL)
        JsonNode quantidadeInicial) {

  public static final String CODIGO_NAO_EDITAVEL = "peca.form.codigo.naoEditavel";
  public static final String QUANTIDADE_NAO_EDITAVEL = "peca.form.quantidade.naoEditavel";
  public static final String QUANTIDADE_ESTOQUE_NAO_EDITAVEL =
      "peca.form.quantidadeEstoque.naoEditavel";
  public static final String QUANTIDADE_INICIAL_NAO_EDITAVEL =
      "peca.form.quantidadeInicial.naoEditavel";

  public PecaAtualizarRequest {
    nome = AparoUnicode.aparar(nome);
  }

  @Override
  public String toString() {
    return "PecaAtualizarRequest";
  }
}
