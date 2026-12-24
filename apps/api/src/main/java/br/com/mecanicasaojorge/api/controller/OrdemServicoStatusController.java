package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.config.OpenApiConfig;
import br.com.mecanicasaojorge.api.dto.OrdemServicoDetalheResponse;
import br.com.mecanicasaojorge.api.dto.TransicaoStatusRequest;
import br.com.mecanicasaojorge.api.entity.StatusOS;
import br.com.mecanicasaojorge.api.exception.ErrorResponse;
import br.com.mecanicasaojorge.api.service.OrdemServicoStatusService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Status da ordem de servico. Controller fino: valida a entrada e delega ao service. */
@RestController
@RequestMapping("/api/v1/ordens-servico/{id}")
@Tag(name = "Ordens de servico")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
@ApiResponse(
    responseCode = "400",
    description = "Campo, parametro ou JSON invalido",
    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
@ApiResponse(
    responseCode = "401",
    description = "Token ausente, invalido ou expirado",
    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
@ApiResponse(
    responseCode = "404",
    description = "OS inexistente",
    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
public class OrdemServicoStatusController {

  private final OrdemServicoStatusService service;

  public OrdemServicoStatusController(OrdemServicoStatusService service) {
    this.service = service;
  }

  @PatchMapping(path = "/status", consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(summary = "Muda o status da OS; cancelar devolve as pecas ao estoque")
  @ApiResponse(responseCode = "200", description = "Detalhe da OS no novo status")
  @ApiResponse(
      responseCode = "409",
      description = "Gravacao simultanea",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "422",
      description = "Transicao de status invalida",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<OrdemServicoDetalheResponse> mudarStatus(
      @PathVariable @Positive Long id,
      // Opcional no binding para o corpo vazio chegar ao service, que aponta o campo (ADR-061);
      // no contrato o corpo continua obrigatorio.
      @io.swagger.v3.oas.annotations.parameters.RequestBody(required = true)
          @Valid
          @RequestBody(required = false)
          TransicaoStatusRequest request,
      @AuthenticationPrincipal Jwt jwt) {
    return ResponseEntity.ok(service.mudarStatus(id, request, jwt.getSubject()));
  }

  @GetMapping("/transicoes")
  @Operation(summary = "Lista os status para os quais a OS pode ir agora")
  @ApiResponse(responseCode = "200", description = "Destinos possiveis; vazio em status final")
  public ResponseEntity<List<StatusOS>> listarTransicoes(@PathVariable @Positive Long id) {
    return ResponseEntity.ok(service.listarTransicoes(id));
  }
}
