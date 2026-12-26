package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.config.OpenApiConfig;
import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.dto.ParcelaListResponse;
import br.com.mecanicasaojorge.api.dto.ParcelaResumoResponse;
import br.com.mecanicasaojorge.api.entity.StatusParcela;
import br.com.mecanicasaojorge.api.exception.ErrorResponse;
import br.com.mecanicasaojorge.api.service.ParcelaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Min;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Leitura de parcelas. Controller fino: valida a entrada e delega ao service. */
@RestController
@RequestMapping("/api/v1/parcelas")
@Tag(name = "Parcelas")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class ParcelaController {

  private final ParcelaService parcelaService;

  public ParcelaController(ParcelaService parcelaService) {
    this.parcelaService = parcelaService;
  }

  @GetMapping("/resumo")
  @Operation(
      summary = "Resume o total a receber e o total em atraso das parcelas em aberto",
      description =
          "Soma dos saldos (previsto menos pago) das parcelas em aberto. totalEmAtraso ja esta "
              + "contido em totalAReceber. Vencimento igual a hoje (America/Sao_Paulo) nao e "
              + "atraso. Valores com 2 casas; sem parcela em aberto, tudo zero.")
  @ApiResponse(responseCode = "200", description = "Totais e quantidade em aberto")
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "500",
      description = "Erro interno inesperado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<ParcelaResumoResponse> resumir(@AuthenticationPrincipal Jwt jwt) {
    return ResponseEntity.ok(parcelaService.resumir(jwt.getSubject()));
  }

  @GetMapping
  @Operation(
      summary = "Lista parcelas com status calculado na leitura",
      description =
          "Sem status, traz so as em aberto (PENDENTE, PARCIAL, ATRASADO). Ordenado por "
              + "vencimento e id. Vencimento igual a hoje (America/Sao_Paulo) nao e atraso. "
              + "size acima de 100 e reduzido a 100.")
  @ApiResponse(responseCode = "200", description = "Pagina de parcelas")
  @ApiResponse(
      responseCode = "400",
      description =
          "status fora de PENDENTE, PARCIAL, PAGO, ATRASADO; page negativa; size menor que 1",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "500",
      description = "Erro interno inesperado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<PaginaResponse<ParcelaListResponse>> listar(
      @Parameter(description = "Status calculado") @RequestParam(required = false)
          StatusParcela status,
      @Parameter(description = "Pagina, base 0") @RequestParam(defaultValue = "0") @Min(0) int page,
      @Parameter(description = "Itens por pagina, teto de 100")
          @RequestParam(defaultValue = "20")
          @Min(1)
          int size,
      @AuthenticationPrincipal Jwt jwt) {
    return ResponseEntity.ok(parcelaService.listar(status, page, size, jwt.getSubject()));
  }
}
