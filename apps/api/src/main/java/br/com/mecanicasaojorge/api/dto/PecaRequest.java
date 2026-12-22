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
 * Entrada de criacao de peca (F14, ADR-049 e ADR-050). Nao tem {@code id}, {@code ativo}, saldo nem
 * usuario: se vierem no corpo, sao ignorados. Nome e codigo sao aparados no construtor, antes do
 * Bean Validation, para limite e unicidade valerem sobre o mesmo valor. A mensagem de cada
 * restricao e a chave i18n do erro (ADR-023) e nunca repete o valor enviado. O {@link #toString()}
 * nao imprime o conteudo.
 */
@Schema(description = "Dados para cadastrar uma peca")
public record PecaRequest(
    @Schema(
            description = "1 a 120 caracteres depois de aparar as pontas",
            example = "Filtro de óleo")
        @NotBlank(message = NOME_OBRIGATORIO)
        @Size(max = NOME_MAX, message = NOME_TAMANHO)
        @JsonDeserialize(using = TextoEstritoOuNuloDeserializer.class)
        String nome,
    @Schema(
            description =
                "1 a 50 caracteres depois de aparar as pontas; unico entre ativas e "
                    + "inativas, sem diferenciar caixa nem acento; gravado com a caixa digitada",
            example = "FO-100")
        @NotBlank(message = CODIGO_OBRIGATORIO)
        @Size(max = CODIGO_MAX, message = CODIGO_TAMANHO)
        @JsonDeserialize(using = TextoEstritoOuNuloDeserializer.class)
        String codigo,
    @Schema(
            description = "Custo: maior que zero, ate 99999999.99, no maximo 2 casas decimais",
            example = "18.50")
        @NotNull(message = CUSTO_INVALIDO)
        @Positive(message = CUSTO_INVALIDO)
        @DecimalMax(value = VALOR_MAXIMO, message = CUSTO_INVALIDO)
        @Digits(integer = 8, fraction = 2, message = CUSTO_INVALIDO)
        @JsonDeserialize(using = DecimalEstritoOuNuloDeserializer.class)
        BigDecimal custo,
    @Schema(
            description =
                "Preco de venda: maior que zero, ate 99999999.99, no maximo 2 casas "
                    + "decimais; pode ficar abaixo do custo",
            example = "25.00")
        @NotNull(message = PRECO_VENDA_INVALIDO)
        @Positive(message = PRECO_VENDA_INVALIDO)
        @DecimalMax(value = VALOR_MAXIMO, message = PRECO_VENDA_INVALIDO)
        @Digits(integer = 8, fraction = 2, message = PRECO_VENDA_INVALIDO)
        @JsonDeserialize(using = DecimalEstritoOuNuloDeserializer.class)
        BigDecimal precoVenda,
    @Schema(
            description =
                "Saldo inicial, inteiro maior ou igual a zero; acima de zero gera uma "
                    + "ENTRADA 'Estoque inicial'",
            example = "10")
        @NotNull(message = QUANTIDADE_INICIAL_INVALIDA)
        @PositiveOrZero(message = QUANTIDADE_INICIAL_INVALIDA)
        @JsonDeserialize(using = InteiroEstritoOuNuloDeserializer.class)
        Integer quantidadeInicial,
    @Schema(description = "Estoque minimo, inteiro maior ou igual a zero", example = "5")
        @NotNull(message = ESTOQUE_MINIMO_INVALIDO)
        @PositiveOrZero(message = ESTOQUE_MINIMO_INVALIDO)
        @JsonDeserialize(using = InteiroEstritoOuNuloDeserializer.class)
        Integer estoqueMinimo) {

  public static final int NOME_MAX = 120;
  public static final int CODIGO_MAX = 50;

  static final String VALOR_MAXIMO = "99999999.99";
  static final String NOME_OBRIGATORIO = "peca.form.nome.obrigatorio";
  static final String NOME_TAMANHO = "peca.form.nome.tamanho";
  static final String CODIGO_OBRIGATORIO = "peca.form.codigo.obrigatorio";
  static final String CODIGO_TAMANHO = "peca.form.codigo.tamanho";
  static final String CUSTO_INVALIDO = "peca.form.custo.invalido";
  static final String PRECO_VENDA_INVALIDO = "peca.form.precoVenda.invalido";
  static final String QUANTIDADE_INICIAL_INVALIDA = "peca.form.quantidadeInicial.invalida";
  static final String ESTOQUE_MINIMO_INVALIDO = "peca.form.estoqueMinimo.invalido";

  public PecaRequest {
    nome = AparoUnicode.aparar(nome);
    codigo = AparoUnicode.aparar(codigo);
  }

  @Override
  public String toString() {
    return "PecaRequest";
  }
}
