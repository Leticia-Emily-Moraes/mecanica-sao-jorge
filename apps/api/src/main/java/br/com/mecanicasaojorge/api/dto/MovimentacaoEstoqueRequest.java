package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import tools.jackson.databind.annotation.JsonDeserialize;

/**
 * Entrada de movimentacao manual de estoque (F16). Nao tem usuario nem saldos: se vierem no corpo,
 * sao ignorados. O sinal de {@code quantidade} depende do tipo e e conferido no service. O motivo e
 * aparado no construtor. O {@link #toString()} nao imprime o conteudo.
 */
@Schema(description = "Movimentacao manual de estoque de uma peca")
public record MovimentacaoEstoqueRequest(
    @Schema(description = "ENTRADA, SAIDA ou AJUSTE", example = "ENTRADA")
        @NotNull(message = TIPO_OBRIGATORIO)
        @JsonDeserialize(using = TipoMovimentacaoEstritoOuNuloDeserializer.class)
        TipoMovimentacao tipo,
    @Schema(
            description =
                "ENTRADA e SAIDA: diferenca a somar ou subtrair, inteiro maior ou igual a 1. "
                    + "AJUSTE: contagem fisica final, inteiro maior ou igual a 0",
            example = "5")
        @NotNull(message = QUANTIDADE_INVALIDA)
        @JsonDeserialize(using = InteiroEstritoOuNuloDeserializer.class)
        Integer quantidade,
    @Schema(
            description = "1 a 255 caracteres depois de aparar as pontas",
            example = "Compra de reposicao")
        @NotBlank(message = MOTIVO_OBRIGATORIO)
        @Size(max = MOTIVO_MAX, message = MOTIVO_TAMANHO)
        @JsonDeserialize(using = TextoEstritoOuNuloDeserializer.class)
        String motivo) {

  public static final int MOTIVO_MAX = 255;

  public static final String TIPO_OBRIGATORIO = "movimentacao.form.tipo.obrigatorio";
  public static final String QUANTIDADE_INVALIDA = "movimentacao.form.quantidade.invalida";
  public static final String MOTIVO_OBRIGATORIO = "movimentacao.form.motivo.obrigatorio";
  public static final String MOTIVO_TAMANHO = "movimentacao.form.motivo.tamanho";

  public MovimentacaoEstoqueRequest {
    motivo = AparoUnicode.aparar(motivo);
  }

  @Override
  public String toString() {
    return "MovimentacaoEstoqueRequest";
  }
}
