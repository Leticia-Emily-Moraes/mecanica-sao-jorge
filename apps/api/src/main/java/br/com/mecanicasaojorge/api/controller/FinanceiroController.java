package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.config.OpenApiConfig;
import br.com.mecanicasaojorge.api.dto.FinanceiroDetalheResponse;
import br.com.mecanicasaojorge.api.dto.FinanceiroResponse;
import br.com.mecanicasaojorge.api.dto.LancamentoManualRequest;
import br.com.mecanicasaojorge.api.dto.LancamentoResponse;
import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import br.com.mecanicasaojorge.api.exception.ErrorResponse;
import br.com.mecanicasaojorge.api.service.FinanceiroService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import java.net.URI;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Lancamentos financeiros. Sem rota de escrita por id: lancamento e imutavel (ADR-064). */
@RestController
@RequestMapping("/api/v1/financeiro")
@Tag(name = "Financeiro")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class FinanceiroController {

  private static final String JSON = MediaType.APPLICATION_JSON_VALUE;
  private static final String FORMATO_DATA = "yyyy-MM-dd";

  private final FinanceiroService financeiroService;

  public FinanceiroController(FinanceiroService financeiroService) {
    this.financeiroService = financeiroService;
  }

  @GetMapping
  @Operation(
      summary = "Lista os lancamentos financeiros de um periodo",
      description =
          "Somente leitura. Limites inclusivos e opcionais; um lado ausente fica aberto. "
              + "Ordem fixa: data decrescente e id decrescente. Origem nula no lancamento manual.")
  @ApiResponse(responseCode = "200", description = "Pagina de lancamentos, vazia se nao houver")
  @ApiResponse(
      responseCode = "400",
      description =
          "Data fora de yyyy-MM-dd, dataInicio posterior a dataFim, tipo diferente de ENTRADA e "
              + "SAIDA, page negativa ou size fora de 1 a 100",
      content = @Content(mediaType = JSON, schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado",
      content = @Content(mediaType = JSON, schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<PaginaResponse<FinanceiroResponse>> listar(
      @Parameter(description = "Primeiro dia do periodo, yyyy-MM-dd", example = "2026-11-01")
          @RequestParam(required = false)
          @DateTimeFormat(pattern = FORMATO_DATA)
          LocalDate dataInicio,
      @Parameter(description = "Ultimo dia do periodo, yyyy-MM-dd", example = "2026-11-30")
          @RequestParam(required = false)
          @DateTimeFormat(pattern = FORMATO_DATA)
          LocalDate dataFim,
      @Parameter(description = "ENTRADA ou SAIDA; ausente traz os dois", example = "SAIDA")
          @RequestParam(required = false)
          TipoLancamento tipo,
      @Parameter(description = "Pagina, base 0", example = "0") @RequestParam(defaultValue = "0")
          int page,
      @Parameter(description = "Itens por pagina, de 1 a 100", example = "20")
          @RequestParam(defaultValue = "20")
          int size) {
    return ResponseEntity.ok(financeiroService.listar(dataInicio, dataFim, tipo, page, size));
  }

  @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(
      summary = "Cria um lancamento manual, sem ordem de servico",
      description =
          "Idempotency-Key opcional (UUID): a mesma chave com o mesmo conteudo devolve o lancamento "
              + "original sem gravar de novo; com outro conteudo, 422.")
  @ApiResponse(
      responseCode = "201",
      description = "Lancamento criado, ou o original em envio repetido",
      content =
          @Content(mediaType = JSON, schema = @Schema(implementation = LancamentoResponse.class)))
  @ApiResponse(
      responseCode = "400",
      description = "Campo, Idempotency-Key ou JSON invalido",
      content = @Content(mediaType = JSON, schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado",
      content = @Content(mediaType = JSON, schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "422",
      description = "Idempotency-Key ja usada com outro conteudo",
      content = @Content(mediaType = JSON, schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<LancamentoResponse> criar(
      @Parameter(description = "UUID do envio, para repetir sem duplicar")
          @RequestHeader(name = "Idempotency-Key", required = false)
          String chaveIdempotencia,
      @Valid @RequestBody LancamentoManualRequest request,
      @AuthenticationPrincipal Jwt jwt) {
    LancamentoResponse lancamento =
        financeiroService.criarManual(request, chaveIdempotencia, jwt.getSubject());
    return ResponseEntity.created(URI.create("/api/v1/financeiro/" + lancamento.id()))
        .body(lancamento);
  }

  @GetMapping("/{id}")
  @Operation(
      summary = "Detalha um lancamento financeiro e a sua origem",
      description =
          "origem traz pagamentoId, ordemServicoId e parcela (numero e total) quando o "
              + "lancamento veio de um pagamento; e nula no lancamento manual.")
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
