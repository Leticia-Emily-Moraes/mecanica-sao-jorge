package br.com.mecanicasaojorge.api.controller;

import br.com.mecanicasaojorge.api.config.OpenApiConfig;
import br.com.mecanicasaojorge.api.dto.PagamentoCreateRequest;
import br.com.mecanicasaojorge.api.dto.PagamentoResponse;
import br.com.mecanicasaojorge.api.exception.ErrorResponse;
import br.com.mecanicasaojorge.api.service.PagamentoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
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
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Pagamentos de uma parcela. Controller fino: valida a entrada e delega ao service. */
@RestController
@RequestMapping("/api/v1/parcelas/{id}/pagamentos")
@Tag(name = "Parcelas")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class ParcelaPagamentoController {

  private static final String JSON = MediaType.APPLICATION_JSON_VALUE;

  private static final String INICIO_DO_ERRO =
      "{\"timestamp\":\"2026-12-24T12:00:00Z\",\"path\":\"/api/v1/parcelas/3/pagamentos\",";

  private static final String EXEMPLO_201 =
      "{\"id\":7,\"valor\":60.00,\"formaPagamento\":\"PIX\",\"data\":\"2026-12-24\","
          + "\"lancamentoId\":12,\"parcela\":{\"id\":3,\"valorPrevisto\":100.00,"
          + "\"valorPago\":60.00,\"saldo\":40.00,\"status\":\"PARCIAL\"}}";

  private static final String INICIO_DO_400 =
      INICIO_DO_ERRO
          + "\"status\":400,\"erro\":\"Bad Request\",\"codigo\":\"VALIDACAO_CAMPO\",\"mensagem\":";

  private static final String EXEMPLO_400_VALOR =
      INICIO_DO_400
          + "\"Valor do pagamento deve ser maior que zero\","
          + "\"erros\":[{\"campo\":\"valor\",\"chave\":null}]}";

  private static final String EXEMPLO_400_CASAS =
      INICIO_DO_400
          + "\"Valor do pagamento deve ter no máximo 8 dígitos inteiros e 2 casas decimais\","
          + "\"erros\":[{\"campo\":\"valor\",\"chave\":null}]}";

  private static final String EXEMPLO_400_VALOR_AUSENTE =
      INICIO_DO_400
          + "\"Informe um valor válido\",\"erros\":[{\"campo\":\"valor\",\"chave\":null}]}";

  private static final String EXEMPLO_400_FORMA_AUSENTE =
      INICIO_DO_400
          + "\"Forma de pagamento é obrigatória\","
          + "\"erros\":[{\"campo\":\"formaPagamento\",\"chave\":null}]}";

  private static final String EXEMPLO_400_FORMA_INVALIDA =
      INICIO_DO_400
          + "\"Forma de pagamento inválida\","
          + "\"erros\":[{\"campo\":\"formaPagamento\",\"chave\":null}]}";

  private static final String EXEMPLO_400_DATA_FUTURA =
      INICIO_DO_400
          + "\"Data do pagamento não pode ser futura\","
          + "\"erros\":[{\"campo\":\"data\",\"chave\":null}]}";

  private static final String EXEMPLO_400_CORPO =
      INICIO_DO_ERRO
          + "\"status\":400,\"erro\":\"Bad Request\",\"codigo\":\"CORPO_INVALIDO\","
          + "\"mensagem\":\"Corpo da requisicao invalido\",\"erros\":[]}";

  private static final String EXEMPLO_401 =
      INICIO_DO_ERRO
          + "\"status\":401,\"erro\":\"Unauthorized\",\"codigo\":\"NAO_AUTENTICADO\","
          + "\"mensagem\":\"Nao autenticado\",\"erros\":[]}";

  private static final String EXEMPLO_404 =
      INICIO_DO_ERRO
          + "\"status\":404,\"erro\":\"Not Found\",\"codigo\":\"PARCELA_NAO_ENCONTRADA\","
          + "\"mensagem\":\"Parcela não encontrada\",\"erros\":[]}";

  private static final String EXEMPLO_409 =
      INICIO_DO_ERRO
          + "\"status\":409,\"erro\":\"Conflict\",\"codigo\":\"GRAVACAO_SIMULTANEA\","
          + "\"mensagem\":\"Conflito de gravacao simultanea, tente novamente\",\"erros\":[]}";

  private static final String INICIO_DO_422 =
      INICIO_DO_ERRO + "\"status\":422,\"erro\":\"Unprocessable Entity\",\"codigo\":";

  private static final String EXEMPLO_422_QUITADA =
      INICIO_DO_422 + "\"PARCELA_QUITADA\",\"mensagem\":\"Parcela já está quitada\",\"erros\":[]}";

  private static final String EXEMPLO_422_SALDO =
      INICIO_DO_422
          + "\"PAGAMENTO_EXCEDE_SALDO\","
          + "\"mensagem\":\"Valor do pagamento excede o saldo da parcela\",\"erros\":[]}";

  private final PagamentoService pagamentoService;

  public ParcelaPagamentoController(PagamentoService pagamentoService) {
    this.pagamentoService = pagamentoService;
  }

  @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
  @Operation(
      summary = "Registra um recebimento da parcela e gera o lancamento de ENTRADA",
      description =
          "formaPagamento aceita DINHEIRO, PIX, CARTAO ou BOLETO. data e opcional (AAAA-MM-DD, "
              + "hoje em America/Sao_Paulo) e nao pode ser futura. Pagamento e lancamento sao "
              + "gravados juntos ou nenhum. Nao ha edicao nem estorno. Idempotency-Key opcional "
              + "(UUID): a mesma chave com o mesmo conteudo devolve a resposta original "
              + "sem gravar.")
  @io.swagger.v3.oas.annotations.parameters.RequestBody(
      required = true,
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = PagamentoCreateRequest.class),
              examples = {
                @ExampleObject(
                    name = "com_data",
                    value = "{\"valor\":60.00,\"formaPagamento\":\"PIX\",\"data\":\"2026-12-24\"}"),
                @ExampleObject(
                    name = "sem_data",
                    value = "{\"valor\":60.00,\"formaPagamento\":\"DINHEIRO\"}")
              }))
  @ApiResponse(
      responseCode = "201",
      description = "Pagamento registrado, com o estado atualizado da parcela",
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = PagamentoResponse.class),
              examples = @ExampleObject(value = EXEMPLO_201)))
  @ApiResponse(
      responseCode = "400",
      description = "Campo, parametro ou JSON invalido",
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = ErrorResponse.class),
              examples = {
                @ExampleObject(name = "valor_nao_positivo", value = EXEMPLO_400_VALOR),
                @ExampleObject(name = "valor_com_casas_demais", value = EXEMPLO_400_CASAS),
                @ExampleObject(name = "valor_ausente", value = EXEMPLO_400_VALOR_AUSENTE),
                @ExampleObject(name = "forma_ausente", value = EXEMPLO_400_FORMA_AUSENTE),
                @ExampleObject(name = "forma_invalida", value = EXEMPLO_400_FORMA_INVALIDA),
                @ExampleObject(name = "data_futura", value = EXEMPLO_400_DATA_FUTURA),
                @ExampleObject(name = "corpo_invalido", value = EXEMPLO_400_CORPO)
              }))
  @ApiResponse(
      responseCode = "401",
      description = "Token ausente, invalido ou expirado",
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = ErrorResponse.class),
              examples = @ExampleObject(value = EXEMPLO_401)))
  @ApiResponse(
      responseCode = "404",
      description = "Parcela inexistente",
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = ErrorResponse.class),
              examples = @ExampleObject(value = EXEMPLO_404)))
  @ApiResponse(
      responseCode = "409",
      description = "Parcela ou OS presa por outra gravacao por mais de 3 s; nada gravado",
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = ErrorResponse.class),
              examples = @ExampleObject(value = EXEMPLO_409)))
  @ApiResponse(
      responseCode = "422",
      description =
          "Parcela quitada, valor maior que o saldo ou Idempotency-Key usada com outro conteudo",
      content =
          @Content(
              mediaType = JSON,
              schema = @Schema(implementation = ErrorResponse.class),
              examples = {
                @ExampleObject(name = "parcela_quitada", value = EXEMPLO_422_QUITADA),
                @ExampleObject(name = "excede_saldo", value = EXEMPLO_422_SALDO)
              }))
  public ResponseEntity<PagamentoResponse> registrar(
      @PathVariable @Positive Long id,
      @Parameter(description = "UUID do envio, para repetir sem duplicar")
          @RequestHeader(name = "Idempotency-Key", required = false)
          String chaveIdempotencia,
      @Valid @RequestBody PagamentoCreateRequest request,
      @AuthenticationPrincipal Jwt jwt) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(pagamentoService.registrar(id, request, chaveIdempotencia, jwt.getSubject()));
  }
}
