package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.config.OpenApiConfig;
import br.com.mecanicasaojorge.api.dto.MovimentacaoEstoqueRequest;
import br.com.mecanicasaojorge.api.dto.MovimentacaoEstoqueResponse;
import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.exception.ErrorResponse;
import br.com.mecanicasaojorge.api.service.MovimentacaoEstoqueService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Movimentacao manual e historico de estoque de uma peca (F16). Controller fino. Sem PUT, PATCH ou
 * DELETE: o historico e imutavel (ADR-053), e o Spring responde 405 nessa rota.
 */
@RestController
@RequestMapping("/api/v1/pecas/{pecaId}/movimentacoes")
@Tag(name = "Movimentacoes de estoque")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class MovimentacaoEstoqueController {

  private final MovimentacaoEstoqueService movimentacaoService;

  public MovimentacaoEstoqueController(MovimentacaoEstoqueService movimentacaoService) {
    this.movimentacaoService = movimentacaoService;
  }

  @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(
      summary = "Registra entrada, saida ou ajuste de estoque de uma peca",
      description =
          "ENTRADA e SAIDA: quantidade e a diferenca, inteiro maior ou igual a 1. AJUSTE: "
              + "quantidade e a contagem fisica final, inteiro maior ou igual a 0 e diferente do "
              + "saldo atual. Motivo obrigatorio, 1 a 255 caracteres depois de aparar as pontas. "
              + "O usuario e o do token. Na resposta, quantidade e a variacao com sinal (SAIDA de "
              + "4 volta -4). A peca e travada na transacao, entao duas saidas simultaneas nunca "
              + "deixam o saldo negativo. Codigos de erro estaveis: VALIDACAO_CAMPO (400, com "
              + "erros[].campo e erros[].chave), ESTOQUE_INSUFICIENTE (400, campo quantidade), "
              + "CORPO_INVALIDO (400), NAO_AUTENTICADO (401), "
              + "PECA_NAO_ENCONTRADA (404), GRAVACAO_SIMULTANEA (409), "
              + "TIPO_CONTEUDO_NAO_SUPORTADO (415), ERRO_INTERNO (500).")
  @ApiResponse(
      responseCode = "201",
      description = "Movimentacao gravada e saldo da peca atualizado",
      content = @Content(schema = @Schema(implementation = MovimentacaoEstoqueResponse.class)))
  @ApiResponse(
      responseCode = "400",
      description =
          "Campo invalido, inclusive tipo fora do enum (VALIDACAO_CAMPO), saida maior que o saldo "
              + "(ESTOQUE_INSUFICIENTE) ou JSON malformado (CORPO_INVALIDO); nada e gravado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado (NAO_AUTENTICADO)",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "404",
      description = "Peca inexistente (PECA_NAO_ENCONTRADA)",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "409",
      description =
          "Espera de lock esgotada (GRAVACAO_SIMULTANEA)",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "415",
      description = "Content-Type diferente de application/json",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "500",
      description = "Erro interno inesperado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<MovimentacaoEstoqueResponse> registrar(
      @PathVariable Long pecaId,
      @Valid @RequestBody MovimentacaoEstoqueRequest request,
      @AuthenticationPrincipal Jwt jwt) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(movimentacaoService.registrarManual(pecaId, request, jwt.getSubject()));
  }

  @GetMapping
  @Operation(
      summary = "Historico de movimentacoes de uma peca",
      description =
          "Da mais recente para a mais antiga. Cada item traz tipo, quantidade (com sinal), "
              + "quantidadeAnterior, quantidadePosterior, motivo, criadoEm (ISO 8601 em UTC) e "
              + "usuario (id e nome, sem email). Peca sem movimentacao devolve 200 com lista "
              + "vazia. Nao espera lock.")
  @ApiResponse(responseCode = "200", description = "Pagina do historico")
  @ApiResponse(
      responseCode = "400",
      description = "Parametro invalido (size fora de 1..100 ou page negativa)",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado (NAO_AUTENTICADO)",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "404",
      description = "Peca inexistente (PECA_NAO_ENCONTRADA)",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "500",
      description = "Erro interno inesperado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<PaginaResponse<MovimentacaoEstoqueResponse>> listar(
      @PathVariable Long pecaId,
      @Parameter(description = "Pagina, base 0") @RequestParam(defaultValue = "0") @Min(0) int page,
      @Parameter(description = "Itens por pagina, de 1 a 100")
          @RequestParam(defaultValue = "20")
          @Min(1)
          @Max(100)
          int size) {
    return ResponseEntity.ok(movimentacaoService.listar(pecaId, page, size));
  }
}
