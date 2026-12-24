package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.config.OpenApiConfig;
import br.com.mecanicasaojorge.api.dto.DescontoRequest;
import br.com.mecanicasaojorge.api.dto.ItemPecaRequest;
import br.com.mecanicasaojorge.api.dto.ItemServicoRequest;
import br.com.mecanicasaojorge.api.dto.OrdemServicoDetalheResponse;
import br.com.mecanicasaojorge.api.exception.ErrorResponse;
import br.com.mecanicasaojorge.api.service.OrdemServicoItemService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import java.net.URI;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Itens e desconto da ordem de servico. Controller fino: valida a entrada e delega ao service. */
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
    description = "OS, item, servico ou peca inexistente",
    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
@ApiResponse(
    responseCode = "409",
    description = "Status da OS nao permite alteracao, ou gravacao simultanea",
    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
public class OrdemServicoItemController {

  private final OrdemServicoItemService service;

  public OrdemServicoItemController(OrdemServicoItemService service) {
    this.service = service;
  }

  @PostMapping(path = "/itens-servico", consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(summary = "Inclui um item de servico com o valor atual do catalogo")
  @ApiResponse(responseCode = "201", description = "Detalhe da OS recalculado")
  @ApiResponse(
      responseCode = "422",
      description = "Servico inativo ou valor acima do limite",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<OrdemServicoDetalheResponse> incluirServico(
      @PathVariable @Positive Long id,
      @Valid @RequestBody ItemServicoRequest request,
      @AuthenticationPrincipal Jwt jwt) {
    return criado(id, service.incluirServico(id, request, jwt.getSubject()));
  }

  @PostMapping(path = "/itens-pecas", consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(summary = "Inclui um item de peca e baixa o estoque")
  @ApiResponse(responseCode = "201", description = "Detalhe da OS recalculado")
  @ApiResponse(
      responseCode = "422",
      description = "Peca inativa, estoque insuficiente ou valor acima do limite",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<OrdemServicoDetalheResponse> incluirPeca(
      @PathVariable @Positive Long id,
      @Valid @RequestBody ItemPecaRequest request,
      @AuthenticationPrincipal Jwt jwt) {
    return criado(id, service.incluirPeca(id, request, jwt.getSubject()));
  }

  @DeleteMapping("/itens-servico/{itemId}")
  @Operation(summary = "Remove um item de servico")
  @ApiResponse(responseCode = "204", description = "Item removido e total recalculado")
  @ApiResponse(
      responseCode = "422",
      description = "O desconto ficaria maior que o total dos itens",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<Void> removerServico(
      @PathVariable @Positive Long id,
      @PathVariable @Positive Long itemId,
      @AuthenticationPrincipal Jwt jwt) {
    service.removerServico(id, itemId, jwt.getSubject());
    return ResponseEntity.noContent().build();
  }

  @DeleteMapping("/itens-pecas/{itemId}")
  @Operation(summary = "Remove um item de peca e estorna o estoque")
  @ApiResponse(responseCode = "204", description = "Item removido, estoque estornado")
  @ApiResponse(
      responseCode = "422",
      description = "O desconto ficaria maior que o total dos itens",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<Void> removerPeca(
      @PathVariable @Positive Long id,
      @PathVariable @Positive Long itemId,
      @AuthenticationPrincipal Jwt jwt) {
    service.removerPeca(id, itemId, jwt.getSubject());
    return ResponseEntity.noContent().build();
  }

  @PatchMapping(path = "/desconto", consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(summary = "Define o desconto em reais da OS")
  @ApiResponse(responseCode = "200", description = "Detalhe da OS recalculado")
  @ApiResponse(
      responseCode = "422",
      description = "Desconto maior que o total dos itens",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<OrdemServicoDetalheResponse> aplicarDesconto(
      @PathVariable @Positive Long id,
      @Valid @RequestBody DescontoRequest request,
      @AuthenticationPrincipal Jwt jwt) {
    return ResponseEntity.ok(service.aplicarDesconto(id, request, jwt.getSubject()));
  }

  private static ResponseEntity<OrdemServicoDetalheResponse> criado(
      Long ordemId, OrdemServicoDetalheResponse corpo) {
    return ResponseEntity.created(URI.create("/api/v1/ordens-servico/" + ordemId)).body(corpo);
  }
}
