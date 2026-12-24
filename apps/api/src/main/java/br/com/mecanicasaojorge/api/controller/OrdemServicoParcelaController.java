package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.config.OpenApiConfig;
import br.com.mecanicasaojorge.api.dto.GerarParcelasRequest;
import br.com.mecanicasaojorge.api.dto.ParcelaResponse;
import br.com.mecanicasaojorge.api.exception.ErrorResponse;
import br.com.mecanicasaojorge.api.service.OrdemServicoParcelaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Parcelas da ordem de servico. Controller fino: valida a entrada e delega ao service. */
@RestController
@RequestMapping("/api/v1/ordens-servico/{id}/parcelas")
@Tag(name = "Ordens de servico")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class OrdemServicoParcelaController {

  private static final String JSON = MediaType.APPLICATION_JSON_VALUE;

  private static final String INICIO_DO_ERRO =
      "{\"timestamp\":\"2026-11-05T12:00:00Z\",\"path\":\"/api/v1/ordens-servico/7/parcelas\",";

  private static final String EXEMPLO_201 =
      "[{\"numero\":1,\"totalParcelas\":3,\"valorPrevisto\":33.33,"
          + "\"dataVencimento\":\"2026-11-10\"},"
          + "{\"numero\":2,\"totalParcelas\":3,\"valorPrevisto\":33.33,"
          + "\"dataVencimento\":\"2026-12-10\"},"
          + "{\"numero\":3,\"totalParcelas\":3,\"valorPrevisto\":33.34,"
          + "\"dataVencimento\":\"2027-01-10\"}]";

  private static final String EXEMPLO_400 =
      INICIO_DO_ERRO
          + "\"status\":400,\"erro\":\"Bad Request\",\"codigo\":\"VALIDACAO_CAMPO\","
          + "\"mensagem\":\"Parcelas semanais não aceitam dia de vencimento\","
          + "\"erros\":[{\"campo\":\"diaVencimento\","
          + "\"chave\":\"os.parcelas.form.diaVencimento.proibido\"}]}";

  private static final String EXEMPLO_401 =
      INICIO_DO_ERRO
          + "\"status\":401,\"erro\":\"Unauthorized\",\"codigo\":\"NAO_AUTENTICADO\","
          + "\"mensagem\":\"Nao autenticado\",\"erros\":[]}";

  private static final String EXEMPLO_404 =
      INICIO_DO_ERRO
          + "\"status\":404,\"erro\":\"Not Found\",\"codigo\":\"ORDEM_SERVICO_NAO_ENCONTRADA\","
          + "\"mensagem\":\"Ordem de serviço não encontrada\",\"erros\":[]}";

  private static final String EXEMPLO_409_STATUS =
      INICIO_DO_ERRO
          + "\"status\":409,\"erro\":\"Conflict\",\"codigo\":\"OS_PARCELAS_STATUS_INVALIDO\","
          + "\"mensagem\":\"A OS precisa estar FINALIZADA ou ENTREGUE para gerar parcelas\","
          + "\"erros\":[{\"campo\":\"status\",\"chave\":\"os.parcelas.status_invalido\"}]}";

  private static final String EXEMPLO_409_JA_GERADAS =
      INICIO_DO_ERRO
          + "\"status\":409,\"erro\":\"Conflict\",\"codigo\":\"OS_PARCELAS_JA_GERADAS\","
          + "\"mensagem\":\"Parcelas já geradas para esta OS\","
          + "\"erros\":[{\"campo\":\"parcelas\",\"chave\":\"os.parcelas.ja_geradas\"}]}";

  private static final String EXEMPLO_422 =
      INICIO_DO_ERRO
          + "\"status\":422,\"erro\":\"Unprocessable Entity\","
          + "\"codigo\":\"OS_PARCELAS_TOTAL_ZERO\","
          + "\"mensagem\":\"OS com total zero não pode gerar parcelas\","
          + "\"erros\":[{\"campo\":\"valorTotal\",\"chave\":\"os.parcelas.total_zero\"}]}";

  private final OrdemServicoParcelaService service;

  public OrdemServicoParcelaController(OrdemServicoParcelaService service) {
    this.service = service;
  }

  @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(summary = "Gera as parcelas do total de uma OS FINALIZADA ou ENTREGUE, uma unica vez")
  @io.swagger.v3.oas.annotations.parameters.RequestBody(
      required = true,
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = GerarParcelasRequest.class),
              examples = {
                @ExampleObject(
                    name = "mensal",
                    value =
                        "{\"numeroParcelas\":3,\"periodicidade\":\"MENSAL\",\"diaVencimento\":10}"),
                @ExampleObject(
                    name = "semanal",
                    value = "{\"numeroParcelas\":3,\"periodicidade\":\"SEMANAL\"}")
              }))
  @ApiResponse(
      responseCode = "201",
      description = "Parcelas criadas",
      content =
          @Content(
              mediaType = JSON,
              array = @ArraySchema(schema = @Schema(implementation = ParcelaResponse.class)),
              examples = @ExampleObject(value = EXEMPLO_201)))
  @ApiResponse(
      responseCode = "400",
      description = "Campo, parametro ou JSON invalido",
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = ErrorResponse.class),
              examples = @ExampleObject(value = EXEMPLO_400)))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado",
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = ErrorResponse.class),
              examples = @ExampleObject(value = EXEMPLO_401)))
  @ApiResponse(
      responseCode = "404",
      description = "OS inexistente",
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = ErrorResponse.class),
              examples = @ExampleObject(value = EXEMPLO_404)))
  @ApiResponse(
      responseCode = "409",
      description = "Status nao permite parcelar, parcelas ja geradas ou gravacao simultanea",
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = ErrorResponse.class),
              examples = {
                @ExampleObject(name = "status_invalido", value = EXEMPLO_409_STATUS),
                @ExampleObject(name = "ja_geradas", value = EXEMPLO_409_JA_GERADAS)
              }))
  @ApiResponse(
      responseCode = "422",
      description = "OS com total zero",
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = ErrorResponse.class),
              examples = @ExampleObject(value = EXEMPLO_422)))
  public ResponseEntity<List<ParcelaResponse>> gerar(
      @PathVariable @Positive Long id, @Valid @RequestBody GerarParcelasRequest request) {
    return ResponseEntity.status(HttpStatus.CREATED).body(service.gerar(id, request));
  }
}
