package br.com.mecanicasaojorge.api.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import tools.jackson.databind.annotation.JsonDeserialize;

/**
 * Entrada da abertura de OS (F18). Nao tem status, data de abertura nem valores: se vierem no
 * corpo, sao ignorados. Aceita tambem os nomes em snake_case do card. O {@link #toString()} nao
 * imprime o conteudo, porque a descricao pode ter dado pessoal.
 */
@Schema(description = "Dados para abrir uma ordem de servico")
public record OrdemServicoCreateRequest(
    @Schema(example = "7")
        @JsonAlias("cliente_id")
        @JsonDeserialize(using = IdEstritoOuNuloDeserializer.class)
        @NotNull(message = CLIENTE_OBRIGATORIO)
        @Positive(message = CLIENTE_OBRIGATORIO)
        Long clienteId,
    @Schema(description = "Veiculo do cliente informado", example = "12")
        @JsonAlias("veiculo_id")
        @JsonDeserialize(using = IdEstritoOuNuloDeserializer.class)
        @NotNull(message = VEICULO_OBRIGATORIO)
        @Positive(message = VEICULO_OBRIGATORIO)
        Long veiculoId,
    @Schema(
            description = "1 a 16383 caracteres depois de aparar as pontas",
            example = "Barulho na suspensao dianteira")
        @JsonAlias("descricao_problema")
        @NotBlank(message = DESCRICAO_OBRIGATORIA)
        @Size(max = DESCRICAO_MAX, message = DESCRICAO_TAMANHO)
        String descricaoProblema,
    @Schema(
            description =
                "Somente dia (AAAA-MM-DD), de hoje (fuso America/Sao_Paulo) ate 9999-12-31",
            example = "2026-12-30")
        @JsonAlias("previsao_entrega")
        @NotNull(message = PREVISAO_OBRIGATORIA)
        @DataGravavel(message = PREVISAO_MAXIMA)
        LocalDate previsaoEntrega) {

  /** A coluna e TEXT (65.535 bytes); com ate 4 bytes por caractere em utf8mb4, sempre cabe. */
  public static final int DESCRICAO_MAX = 16_383;

  public static final String CLIENTE_OBRIGATORIO = "Informe o cliente";
  public static final String VEICULO_OBRIGATORIO = "Informe o veículo";
  public static final String DESCRICAO_OBRIGATORIA = "Informe a descrição do problema";
  public static final String DESCRICAO_TAMANHO =
      "A descrição do problema deve ter no máximo 16383 caracteres";
  public static final String PREVISAO_OBRIGATORIA = "Informe a previsão de entrega";
  public static final String PREVISAO_MAXIMA =
      "A previsão de entrega deve ser no máximo 31/12/9999";

  public OrdemServicoCreateRequest {
    descricaoProblema = AparoUnicode.aparar(descricaoProblema);
  }

  @Override
  public String toString() {
    return "OrdemServicoCreateRequest";
  }
}
