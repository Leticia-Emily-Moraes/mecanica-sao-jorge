package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.config.OpenApiConfig;
import br.com.mecanicasaojorge.api.dto.FinanceiroDetalheResponse;
import br.com.mecanicasaojorge.api.exception.ErrorResponse;
import br.com.mecanicasaojorge.api.service.FinanceiroService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Positive;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Lancamentos financeiros. Sem rota de escrita por id: lancamento e imutavel (ADR-064). */
@RestController
@RequestMapping("/api/v1/financeiro")
@Tag(name = "Financeiro")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class FinanceiroController {

  private static final String JSON = MediaType.APPLICATION_JSON_VALUE;

  private final FinanceiroService financeiroService;

  public FinanceiroController(FinanceiroService financeiroService) {
    this.financeiroService = financeiroService;
  }

  @GetMapping("/{id}")
  @Operation(
      summary = "Detalha um lancamento financeiro e a sua origem",
      description =
          "origem traz pagamentoId e ordemServicoId quando o lancamento veio de um pagamento; "
              + "e nula no lancamento manual.")
  @ApiResponse(
      responseCode = "200",
      description = "Lancamento encontrado",
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = FinanceiroDetalheResponse.class)))
  @ApiResponse(
      responseCode = "400",
      description = "Id que nao e um numero positivo",
      content = @Content(mediaType = JSON, schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado",
      content = @Content(mediaType = JSON, schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "404",
      description = "Lancamento inexistente",
      content = @Content(mediaType = JSON, schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<FinanceiroDetalheResponse> detalhar(@PathVariable @Positive Long id) {
    return ResponseEntity.ok(financeiroService.detalhar(id));
  }
}
