package br.com.mecanicasaojorge.api.exception;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;
import static org.mockito.Mockito.when;

import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@ExtendWith(MockitoExtension.class)
class GlobalExceptionHandlerTest {

  private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

  @Mock private HttpServletRequest request;

  private static final class ErroDeExemplo extends AppError {
    ErroDeExemplo(String mensagem) {
      super(CodigoErro.ERRO_INTERNO, mensagem);
    }
  }

  @Test
  void shouldReturnUnprocessableEntityWithStandardBodyWhenAppErrorIsThrown() {
    when(request.getRequestURI()).thenReturn("/api/v1/exemplo");
    AppError erro = new ErroDeExemplo("falha de exemplo");

    ResponseEntity<ErrorResponse> response = handler.handleAppError(erro, request);

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().mensagem()).isEqualTo("falha de exemplo");
    assertThat(response.getBody().erro())
        .isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY.getReasonPhrase());
    assertThat(response.getBody().path()).isEqualTo("/api/v1/exemplo");
    assertThat(response.getBody().timestamp()).isNotNull();
  }

  @Test
  void shouldReturnNotFoundWithFixedMessageWhenDomainResourceDoesNotExist() {
    when(request.getRequestURI()).thenReturn("/api/v1/clientes/999999");

    ResponseEntity<ErrorResponse> response =
        handler.handleRecursoNaoEncontrado(new ClienteNaoEncontradoException(), request);

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().status()).isEqualTo(404);
    assertThat(response.getBody().erro()).isEqualTo("Not Found");
    assertThat(response.getBody().mensagem()).isEqualTo("Cliente nao encontrado");
    assertThat(response.getBody().path()).isEqualTo("/api/v1/clientes/999999");
    assertThat(response.getBody().timestamp()).isNotNull();
  }

  @Test
  void shouldPickMoreSpecificHandlerWhenDomainNotFoundIsAlsoAnAppError() throws Exception {
    var resolver =
        new org.springframework.web.method.annotation.ExceptionHandlerMethodResolver(
            GlobalExceptionHandler.class);

    assertThat(resolver.resolveMethodByThrowable(new ClienteNaoEncontradoException()).getName())
        .isEqualTo("handleRecursoNaoEncontrado");
    assertThat(resolver.resolveMethodByThrowable(new ErroDeExemplo("x")).getName())
        .isEqualTo("handleAppError");
    assertThat(resolver.resolveMethodByThrowable(new CredenciaisInvalidasException()).getName())
        .isEqualTo("handleCredenciaisInvalidas");
    assertThat(resolver.resolveMethodByThrowable(new java.util.NoSuchElementException()).getName())
        .isEqualTo("handleUnexpected");
  }

  @Test
  void shouldReturnBadRequestNamingOnlyTheParameterWhenPathVariableIsMissing() throws Exception {
    when(request.getRequestURI()).thenReturn("/api/v1/clientes/ ");
    var parametro =
        new org.springframework.core.MethodParameter(
            GlobalExceptionHandlerTest.class.getDeclaredMethod("alvo", Long.class), 0);

    ResponseEntity<ErrorResponse> response =
        handler.handleMissingPathVariable(
            new org.springframework.web.bind.MissingPathVariableException("id", parametro, true),
            request);

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().status()).isEqualTo(400);
    assertThat(response.getBody().mensagem()).isEqualTo("Parametro invalido: id");
  }

  @Test
  void shouldKeepServerErrorWhenPathVariableIsMissingFromTheRouteMapping() throws Exception {
    when(request.getRequestURI()).thenReturn("/api/v1/clientes/7");
    var parametro =
        new org.springframework.core.MethodParameter(
            GlobalExceptionHandlerTest.class.getDeclaredMethod("alvo", Long.class), 0);

    ResponseEntity<ErrorResponse> response =
        handler.handleMissingPathVariable(
            new org.springframework.web.bind.MissingPathVariableException("id", parametro, false),
            request);

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().status()).isEqualTo(500);
    assertThat(response.getBody().mensagem()).isEqualTo("Erro interno inesperado");
  }

  @SuppressWarnings("unused")
  private void alvo(Long id) {}

  @Test
  void shouldReturnNotFoundWithFixedMessageWhenResourceDoesNotExist() {
    when(request.getRequestURI()).thenReturn("/api/v1/rota-inexistente");

    ResponseEntity<ErrorResponse> response =
        handler.handleNotFound(
            new NoResourceFoundException(
                HttpMethod.GET, "/api/v1/rota-inexistente", "api/v1/rota-inexistente"),
            request);

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().erro()).isEqualTo("Not Found");
    assertThat(response.getBody().mensagem()).isEqualTo("Recurso nao encontrado");
    assertThat(response.getBody().path()).isEqualTo("/api/v1/rota-inexistente");
  }

  @Test
  void shouldReturnMethodNotAllowedWithAllowHeaderWhenMethodIsNotSupported() {
    when(request.getRequestURI()).thenReturn("/api/v1/clientes");

    ResponseEntity<ErrorResponse> response =
        handler.handleMethodNotSupported(
            new HttpRequestMethodNotSupportedException("DELETE", List.of("GET")), request);

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.METHOD_NOT_ALLOWED);
    assertThat(response.getHeaders().getAllow()).contains(HttpMethod.GET);
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().erro()).isEqualTo("Method Not Allowed");
    assertThat(response.getBody().mensagem()).isEqualTo("Metodo nao permitido");
    assertThat(response.getBody().path()).isEqualTo("/api/v1/clientes");
  }

  @Test
  void shouldReturnInternalServerErrorWithoutLeakingDetailsWhenUnexpectedExceptionIsThrown() {
    when(request.getRequestURI()).thenReturn("/api/v1/exemplo");

    ResponseEntity<ErrorResponse> response =
        handler.handleUnexpected(new RuntimeException("stacktrace sensivel"), request);

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().mensagem()).isEqualTo("Erro interno inesperado");
  }

  @Test
  void shouldListFieldErrorsSortedWithNullKeyWhenMessageIsNotAnI18nKeyAndNeverEchoRejectedValue()
      throws Exception {
    when(request.getRequestURI()).thenReturn("/api/v1/veiculos/1");
    var alvo = new Object();
    var binding = new BeanPropertyBindingResult(alvo, "veiculoRequest");
    binding.addError(
        new FieldError(
            "veiculoRequest", "placa", "ZZZ-valor-sensivel", false, null, null, "Texto livre"));
    binding.addError(
        new FieldError(
            "veiculoRequest", "marca", null, false, null, null, "veiculo.form.marca.obrigatoria"));
    binding.addError(
        new FieldError("veiculoRequest", "ano", null, false, null, null, "veiculo.form.ano.faixa"));
    var parametro =
        new org.springframework.core.MethodParameter(
            GlobalExceptionHandlerTest.class.getDeclaredMethod("alvo", Long.class), 0);

    ResponseEntity<ErrorResponse> response =
        handler.handleValidation(new MethodArgumentNotValidException(parametro, binding), request);

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().erros())
        .extracting(ErroCampo::campo, ErroCampo::chave)
        .containsExactly(
            tuple("ano", "veiculo.form.ano.faixa"),
            tuple("marca", "veiculo.form.marca.obrigatoria"),
            tuple("placa", null));
    assertThat(response.getBody().toString()).doesNotContain("ZZZ-valor-sensivel");
  }
}
