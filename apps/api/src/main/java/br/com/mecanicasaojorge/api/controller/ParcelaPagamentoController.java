package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.config.OpenApiConfig;
import br.com.mecanicasaojorge.api.dto.PagamentoCreateRequest;
import br.com.mecanicasaojorge.api.dto.PagamentoResponse;
import br.com.mecanicasaojorge.api.service.PagamentoService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Pagamentos de uma parcela. Controller fino: valida a entrada e delega ao service. */
@RestController
@RequestMapping("/api/v1/parcelas/{id}/pagamentos")
@Tag(name = "Parcelas")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class ParcelaPagamentoController {

  private final PagamentoService pagamentoService;

  public ParcelaPagamentoController(PagamentoService pagamentoService) {
    this.pagamentoService = pagamentoService;
  }

  @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
  public ResponseEntity<PagamentoResponse> registrar(
      @PathVariable @Positive Long id,
      @Valid @RequestBody PagamentoCreateRequest request,
      @AuthenticationPrincipal Jwt jwt) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(pagamentoService.registrar(id, request, jwt.getSubject()));
  }
}
