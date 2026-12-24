package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.dto.GerarParcelasRequest;
import br.com.mecanicasaojorge.api.dto.ParcelaResponse;
import br.com.mecanicasaojorge.api.service.OrdemServicoParcelaService;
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
public class OrdemServicoParcelaController {

  private final OrdemServicoParcelaService service;

  public OrdemServicoParcelaController(OrdemServicoParcelaService service) {
    this.service = service;
  }

  @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
  public ResponseEntity<List<ParcelaResponse>> gerar(
      @PathVariable @Positive Long id, @Valid @RequestBody GerarParcelasRequest request) {
    return ResponseEntity.status(HttpStatus.CREATED).body(service.gerar(id, request));
  }
}
