package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.config.OpenApiConfig;
import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.dto.PecaAtualizarRequest;
import br.com.mecanicasaojorge.api.dto.PecaListResponse;
import br.com.mecanicasaojorge.api.dto.PecaRequest;
import br.com.mecanicasaojorge.api.dto.PecaResponse;
import br.com.mecanicasaojorge.api.exception.ErrorResponse;
import br.com.mecanicasaojorge.api.service.PecaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.net.URI;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Endpoints do catalogo de pecas. Controller fino: valida a entrada e delega ao service. */
@RestController
@RequestMapping("/api/v1/pecas")
@Tag(name = "Pecas")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class PecaController {

  private final PecaService pecaService;

  public PecaController(PecaService pecaService) {
    this.pecaService = pecaService;
  }

  @GetMapping
  @Operation(
      summary = "Lista pecas com busca opcional e alerta de estoque minimo",
      description =
          "Busca por trecho no nome ou no codigo, sem diferenciar maiusculas e acentos. O termo "
              + "vale como texto literal. Ordenado por nome e id. estoqueBaixo e true quando "
              + "quantidadeEstoque <= estoqueMinimo. Nao devolve custo. Pagina alem do fim "
              + "devolve 200 com lista vazia e o total real.")
  @ApiResponse(responseCode = "200", description = "Pagina de pecas")
  @ApiResponse(
      responseCode = "400",
      description = "Parametro invalido (size fora de 1..100, page negativa, q com mais de 100)",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "500",
      description = "Erro interno inesperado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<PaginaResponse<PecaListResponse>> listar(
      @Parameter(description = "Termo de busca no nome ou codigo (maximo 100 caracteres)")
          @RequestParam(required = false)
          @Size(max = 100)
          String q,
      @Parameter(description = "Pagina, base 0") @RequestParam(defaultValue = "0") @Min(0) int page,
      @Parameter(description = "Itens por pagina, de 1 a 100")
          @RequestParam(defaultValue = "20")
          @Min(1)
          @Max(100)
          int size,
      @AuthenticationPrincipal Jwt jwt) {
    return ResponseEntity.ok(pecaService.listar(q, page, size, jwt.getSubject()));
  }

  @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(
      summary = "Cadastra uma peca",
      description =
          "A peca nasce ativa; id, ativo, saldo e usuario, se enviados, sao ignorados. Nome e "
              + "codigo sao gravados sem espacos nas pontas; o codigo e unico entre ativas e "
              + "inativas, sem diferenciar caixa nem acento. Quantidade inicial maior que zero "
              + "grava uma ENTRADA 'Estoque inicial' na mesma transacao; zero nao gera "
              + "movimentacao. Preco de venda abaixo do custo e aceito. Codigos de erro "
              + "estaveis: VALIDACAO_CAMPO (400, com erros[].campo e erros[].chave), "
              + "CORPO_INVALIDO (400), NAO_AUTENTICADO (401), PECA_CODIGO_DUPLICADO (409, campo "
              + "codigo), GRAVACAO_SIMULTANEA (409), TIPO_CONTEUDO_NAO_SUPORTADO (415), "
              + "ERRO_INTERNO (500). O Location e relativo.")
  @ApiResponse(
      responseCode = "201",
      description = "Peca criada, ativa; Location aponta para o recurso",
      content = @Content(schema = @Schema(implementation = PecaResponse.class)))
  @ApiResponse(
      responseCode = "400",
      description =
          "Campo invalido (VALIDACAO_CAMPO, com campo e chave por erro) ou JSON malformado ou de "
              + "tipo errado (CORPO_INVALIDO); nunca traz o valor enviado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado (NAO_AUTENTICADO)",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "409",
      description =
          "Ja existe peca, ativa ou inativa, com codigo equivalente (PECA_CODIGO_DUPLICADO) ou "
              + "houve disputa de gravacao (GRAVACAO_SIMULTANEA)",
      content =
          @Content(
              schema = @Schema(implementation = ErrorResponse.class),
              examples =
                  @ExampleObject(
                      value =
                          """
                          {"timestamp": "2026-11-27T10:00:00-03:00", "status": 409,
                           "erro": "Conflict", "codigo": "PECA_CODIGO_DUPLICADO",
                           "mensagem": "Codigo de peca ja cadastrado",
                           "path": "/api/v1/pecas",
                           "erros": [{"campo": "codigo",
                                      "chave": "peca.form.codigo.duplicado"}]}""")))
  @ApiResponse(
      responseCode = "415",
      description = "Content-Type diferente de application/json",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "500",
      description = "Erro interno inesperado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<PecaResponse> criar(
      @Valid @RequestBody PecaRequest request, @AuthenticationPrincipal Jwt jwt) {
    PecaResponse criada = pecaService.criar(request, jwt.getSubject());
    return ResponseEntity.status(HttpStatus.CREATED)
        .location(URI.create("/api/v1/pecas/" + criada.id()))
        .body(criada);
  }

  @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(
      summary = "Edita nome, custo, preco de venda e estoque minimo de uma peca",
      description =
          "Substituicao dos quatro campos, todos obrigatorios. quantidade, codigo, ativo e id, "
              + "se enviados, sao ignorados sem erro: o saldo so muda por movimentacao e o "
              + "codigo nao e editavel. Preco de venda abaixo do custo e aceito. Ordens de "
              + "servico ja criadas mantem o valor cobrado na venda. Em edicao simultanea vale a "
              + "ultima gravacao. Codigos de erro estaveis: VALIDACAO_CAMPO (400, com "
              + "erros[].campo e erros[].chave), CORPO_INVALIDO (400), NAO_AUTENTICADO (401), "
              + "PECA_NAO_ENCONTRADA (404), TIPO_CONTEUDO_NAO_SUPORTADO (415), ERRO_INTERNO "
              + "(500).")
  @ApiResponse(
      responseCode = "200",
      description = "Peca atualizada, com estoqueBaixo recalculado",
      content = @Content(schema = @Schema(implementation = PecaResponse.class)))
  @ApiResponse(
      responseCode = "400",
      description =
          "Campo invalido (VALIDACAO_CAMPO, com campo e chave por erro) ou JSON malformado ou de "
              + "tipo errado (CORPO_INVALIDO); nada e alterado",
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
      responseCode = "415",
      description = "Content-Type diferente de application/json",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "500",
      description = "Erro interno inesperado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<PecaResponse> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody PecaAtualizarRequest request,
      @AuthenticationPrincipal Jwt jwt) {
    return ResponseEntity.ok(pecaService.atualizar(id, request, jwt.getSubject()));
  }
}
