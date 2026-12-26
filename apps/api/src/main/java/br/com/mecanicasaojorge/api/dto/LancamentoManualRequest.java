package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import tools.jackson.databind.annotation.JsonDeserialize;

/**
 * Entrada do lancamento manual (F32). Nao tem vinculos: se vierem no corpo, sao ignorados. A regra
 * de data nao futura e do service. O {@link #toString()} nao imprime o conteudo.
 */
@Schema(description = "Lancamento financeiro manual, sem ordem de servico")
public record LancamentoManualRequest(
    @Schema(description = "ENTRADA ou SAIDA", example = "SAIDA")
        @NotNull(message = TIPO_INVALIDO)
        @JsonDeserialize(using = TipoLancamentoEstritoOuNuloDeserializer.class)
        TipoLancamento tipo,
    @Schema(description = "Maior que zero, ate 2 casas decimais", example = "1500.00")
        @NotNull(message = VALOR_AUSENTE)
        @Positive(message = VALOR_NAO_POSITIVO)
        @Digits(integer = 8, fraction = 2, message = VALOR_DIGITOS)
        @JsonDeserialize(using = DecimalEstritoOuNuloDeserializer.class)
        BigDecimal valor,
    @Schema(
            description = "1 a 255 caracteres depois de aparar as pontas",
            example = "Aluguel de novembro")
        @NotBlank(message = DESCRICAO_AUSENTE)
        @Size(max = DESCRICAO_MAX, message = DESCRICAO_TAMANHO)
        @JsonDeserialize(using = TextoEstritoOuNuloDeserializer.class)
        String descricao,
    @Schema(description = "AAAA-MM-DD, hoje ou passada", example = "2026-11-05")
        @NotNull(message = DATA_INVALIDA)
        @JsonDeserialize(using = DataIsoEstritaOuNulaDeserializer.class)
        LocalDate data) {

  public static final int DESCRICAO_MAX = 255;

  public static final String TIPO_INVALIDO = "O tipo deve ser ENTRADA ou SAIDA";
  public static final String VALOR_AUSENTE = "Informe um valor válido";
  public static final String VALOR_NAO_POSITIVO = "O valor deve ser maior que zero";
  public static final String VALOR_DIGITOS =
      "O valor deve ter no máximo 8 dígitos inteiros e 2 casas decimais";
  public static final String DESCRICAO_AUSENTE = "Informe a descrição";
  public static final String DESCRICAO_TAMANHO = "A descrição deve ter no máximo 255 caracteres";
  public static final String DATA_INVALIDA = "Informe uma data válida no formato AAAA-MM-DD";

  public LancamentoManualRequest {
    descricao = AparoUnicode.aparar(descricao);
  }

  @Override
  public String toString() {
    return "LancamentoManualRequest";
  }
}
