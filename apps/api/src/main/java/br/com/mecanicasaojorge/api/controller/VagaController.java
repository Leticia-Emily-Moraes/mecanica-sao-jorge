package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.config.OpenApiConfig;
import br.com.mecanicasaojorge.api.dto.OcupacaoVagaRequest;
import br.com.mecanicasaojorge.api.dto.VagaResponse;
import br.com.mecanicasaojorge.api.exception.ErrorResponse;
import br.com.mecanicasaojorge.api.service.VagaService;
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
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Vagas da garagem. Controller fino: valida a entrada e delega ao service. */
@RestController
@RequestMapping("/api/v1/vagas")
@Tag(name = "Vagas")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
@ApiResponse(
    responseCode = "401",
    description = "Token ausente, invalido ou expirado",
    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
public class VagaController {

  private final VagaService service;

  public VagaController(VagaService service) {
    this.service = service;
  }

  @GetMapping
  @Operation(summary = "Lista as 3 vagas por numero, com o veiculo e a data de entrada")
  @ApiResponse(responseCode = "200", description = "Vagas; livre tem veiculo e ocupadaDesde nulos")
  public ResponseEntity<List<VagaResponse>> listar() {
    return ResponseEntity.ok(service.listar());
  }

  @PutMapping(path = "/{id}/ocupacao", consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(summary = "Ocupa a vaga livre; repetir com o mesmo veiculo mantem a data")
  @ApiResponse(responseCode = "200", description = "Vaga ocupada")
  @ApiResponse(
      responseCode = "400",
      description = "Campo, parametro ou JSON invalido",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "404",
      description = "Vaga ou veiculo inexistente",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "409",
      description = "Vaga ocupada, veiculo em outra vaga ou gravacao simultanea",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<VagaResponse> ocupar(
      @PathVariable @Positive Long id,
      @Valid @RequestBody OcupacaoVagaRequest request,
      @AuthenticationPrincipal Jwt jwt) {
    return ResponseEntity.ok(service.ocupar(id, request, jwt.getSubject()));
  }

  @DeleteMapping("/{id}/ocupacao")
  @Operation(summary = "Libera a vaga e apaga a data de entrada")
  @ApiResponse(responseCode = "204", description = "Vaga livre")
  @ApiResponse(
      responseCode = "400",
      description = "Parametro invalido",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "404",
      description = "Vaga inexistente",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "409",
      description = "Gravacao simultanea",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<Void> liberar(
      @PathVariable @Positive Long id, @AuthenticationPrincipal Jwt jwt) {
    service.liberar(id, jwt.getSubject());
    return ResponseEntity.noContent().build();
  }
}
