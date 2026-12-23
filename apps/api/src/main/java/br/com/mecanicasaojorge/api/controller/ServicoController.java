package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.config.OpenApiConfig;
import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.dto.ServicoAtualizarRequest;
import br.com.mecanicasaojorge.api.dto.ServicoListResponse;
import br.com.mecanicasaojorge.api.dto.ServicoRequest;
import br.com.mecanicasaojorge.api.dto.ServicoResponse;
import br.com.mecanicasaojorge.api.exception.ErrorResponse;
import br.com.mecanicasaojorge.api.service.ServicoService;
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
import jakarta.validation.constraints.Pattern;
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

/** Endpoints do catalogo de servicos. Controller fino: valida a entrada e delega ao service. */
@RestController
@RequestMapping("/api/v1/servicos")
@Tag(name = "Servicos")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class ServicoController {

  private final ServicoService servicoService;

  public ServicoController(ServicoService servicoService) {
    this.servicoService = servicoService;
  }

  @GetMapping
  @Operation(
      summary = "Lista servicos com busca opcional",
      description =
          "Busca por trecho no nome, sem diferenciar maiusculas e acentos. O termo vale como "
              + "texto literal. O filtro ativo e opcional: ausente lista ativos e inativos. "
              + "Ordenado por nome e id. Pagina alem do fim devolve 200 com lista vazia e o "
              + "total real.")
  @ApiResponse(responseCode = "200", description = "Pagina de servicos")
  @ApiResponse(
      responseCode = "400",
      description =
          "Parametro invalido (size fora de 1..100, page negativa, q com mais de 100, "
              + "ativo diferente de true ou false em minusculas)",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "500",
      description = "Erro interno inesperado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<PaginaResponse<ServicoListResponse>> listar(
      @Parameter(description = "Termo de busca no nome (maximo 100 caracteres)")
          @RequestParam(required = false)
          @Size(max = 100)
          String q,
      @Parameter(
              description = "Filtro: true so ativos, false so inativos; ausente lista todos",
              schema = @Schema(allowableValues = {"true", "false"}))
          @RequestParam(required = false)
          @Pattern(regexp = "true|false")
          String ativo,
      @Parameter(description = "Pagina, base 0") @RequestParam(defaultValue = "0") @Min(0) int page,
      @Parameter(description = "Itens por pagina, de 1 a 100")
          @RequestParam(defaultValue = "20")
          @Min(1)
          @Max(100)
          int size,
      @AuthenticationPrincipal Jwt jwt) {
    Boolean filtroAtivo = ativo == null ? null : Boolean.valueOf(ativo);
    return ResponseEntity.ok(servicoService.listar(q, filtroAtivo, page, size, jwt.getSubject()));
  }

  @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(
      summary = "Cadastra um servico",
      description =
          "O servico nasce ativo; o campo ativo, se enviado, e ignorado. O nome e gravado sem "
              + "espacos nas pontas e e unico entre ativos e inativos, sem diferenciar caixa nem "
              + "acento. Codigos de erro estaveis: VALIDACAO_CAMPO (400, com erros[].campo e "
              + "erros[].chave), CORPO_INVALIDO (400), NAO_AUTENTICADO (401), "
              + "SERVICO_NOME_DUPLICADO (409, campo nome), GRAVACAO_SIMULTANEA (409), "
              + "TIPO_CONTEUDO_NAO_SUPORTADO (415), ERRO_INTERNO (500). O Location e relativo.")
  @ApiResponse(
      responseCode = "201",
      description = "Servico criado, ativo; Location aponta para o recurso",
      content = @Content(schema = @Schema(implementation = ServicoResponse.class)))
  @ApiResponse(
      responseCode = "400",
      description =
          "Campo invalido (VALIDACAO_CAMPO, com campo e chave por erro) ou JSON malformado ou de "
              + "tipo errado (CORPO_INVALIDO); nunca traz o valor enviado",
      content =
          @Content(
              schema = @Schema(implementation = ErrorResponse.class),
              examples =
                  @ExampleObject(
                      value =
                          """
                          {"timestamp": "2026-11-27T10:00:00-03:00", "status": 400,
                           "erro": "Bad Request", "codigo": "VALIDACAO_CAMPO",
                           "mensagem": "servico.form.nome.obrigatorio",
                           "path": "/api/v1/servicos",
                           "erros": [{"campo": "nome",
                                      "chave": "servico.form.nome.obrigatorio"}]}""")))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado (NAO_AUTENTICADO)",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "409",
      description =
          "Ja existe servico, ativo ou inativo, com nome equivalente (SERVICO_NOME_DUPLICADO) ou "
              + "houve disputa de gravacao (GRAVACAO_SIMULTANEA)",
      content =
          @Content(
              schema = @Schema(implementation = ErrorResponse.class),
              examples =
                  @ExampleObject(
                      value =
                          """
                          {"timestamp": "2026-11-27T10:00:00-03:00", "status": 409,
                           "erro": "Conflict", "codigo": "SERVICO_NOME_DUPLICADO",
                           "mensagem": "Servico ja cadastrado com este nome",
                           "path": "/api/v1/servicos",
                           "erros": [{"campo": "nome",
                                      "chave": "servico.form.nome.duplicado"}]}""")))
  @ApiResponse(
      responseCode = "415",
      description = "Content-Type diferente de application/json",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "500",
      description = "Erro interno inesperado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<ServicoResponse> criar(
      @Valid @RequestBody ServicoRequest request, @AuthenticationPrincipal Jwt jwt) {
    ServicoResponse criado = servicoService.criar(request, jwt.getSubject());
    return ResponseEntity.status(HttpStatus.CREATED)
        .location(URI.create("/api/v1/servicos/" + criado.id()))
        .body(criado);
  }

  @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(
      summary = "Edita um servico, inclusive ativa e inativa",
      description =
          "Substituicao completa: nome, valorPadraoMaoObra, tempoEstimadoHoras e ativo sao "
              + "obrigatorios. ativo=false inativa sem excluir; true reativa. O nome e gravado "
              + "sem espacos nas pontas e e unico entre ativos e inativos (ADR-048), sem "
              + "diferenciar caixa nem acento; o proprio servico nao conta. Codigos de erro estaveis: "
              + "VALIDACAO_CAMPO (400), CORPO_INVALIDO (400), NAO_AUTENTICADO (401), "
              + "SERVICO_NAO_ENCONTRADO (404), SERVICO_NOME_DUPLICADO (409, campo nome), "
              + "GRAVACAO_SIMULTANEA (409), TIPO_CONTEUDO_NAO_SUPORTADO (415), ERRO_INTERNO (500).")
  @ApiResponse(
      responseCode = "200",
      description = "Servico atualizado",
      content =
          @Content(
              schema = @Schema(implementation = ServicoResponse.class),
              examples =
                  @ExampleObject(
                      value =
                          """
                          {"id": 2, "nome": "Alinhamento e balanceamento",
                           "valorPadraoMaoObra": 120.00, "tempoEstimadoHoras": 1.5,
                           "ativo": true}""")))
  @ApiResponse(
      responseCode = "400",
      description = "Campo invalido (VALIDACAO_CAMPO, campo e chave) ou corpo malformado",
      content =
          @Content(
              schema = @Schema(implementation = ErrorResponse.class),
              examples =
                  @ExampleObject(
                      value =
                          """
                          {"timestamp": "2026-12-23T10:00:00-03:00", "status": 400,
                           "erro": "Bad Request", "codigo": "VALIDACAO_CAMPO",
                           "mensagem": "servico.form.ativo.obrigatorio",
                           "path": "/api/v1/servicos/2",
                           "erros": [{"campo": "ativo",
                                      "chave": "servico.form.ativo.obrigatorio"}]}""")))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "404",
      description = "Servico inexistente (SERVICO_NAO_ENCONTRADO)",
      content =
          @Content(
              schema = @Schema(implementation = ErrorResponse.class),
              examples =
                  @ExampleObject(
                      value =
                          """
                          {"timestamp": "2026-12-23T10:00:00-03:00", "status": 404,
                           "erro": "Not Found", "codigo": "SERVICO_NAO_ENCONTRADO",
                           "mensagem": "Servico nao encontrado",
                           "path": "/api/v1/servicos/999", "erros": []}""")))
  @ApiResponse(
      responseCode = "409",
      description = "Outro servico com nome equivalente ou disputa de gravacao",
      content =
          @Content(
              schema = @Schema(implementation = ErrorResponse.class),
              examples =
                  @ExampleObject(
                      value =
                          """
                          {"timestamp": "2026-12-23T10:00:00-03:00", "status": 409,
                           "erro": "Conflict", "codigo": "SERVICO_NOME_DUPLICADO",
                           "mensagem": "Servico ja cadastrado com este nome",
                           "path": "/api/v1/servicos/2",
                           "erros": [{"campo": "nome",
                                      "chave": "servico.form.nome.duplicado"}]}""")))
  @ApiResponse(
      responseCode = "415",
      description = "Content-Type diferente de application/json",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(
      responseCode = "500",
      description = "Erro interno inesperado",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  public ResponseEntity<ServicoResponse> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody ServicoAtualizarRequest request,
      @AuthenticationPrincipal Jwt jwt) {
    return ResponseEntity.ok(servicoService.atualizar(id, request, jwt.getSubject()));
  }
}
