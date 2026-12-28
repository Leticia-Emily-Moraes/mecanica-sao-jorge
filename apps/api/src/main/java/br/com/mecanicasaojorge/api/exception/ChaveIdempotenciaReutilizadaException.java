package br.com.mecanicasaojorge.api.exception;

/** Mesma {@code Idempotency-Key} com outro conteudo: 422 e nada gravado. */
public class ChaveIdempotenciaReutilizadaException extends AppError {

  public static final String MENSAGEM =
      "Idempotency-Key já usada com outro conteúdo; envie uma nova chave";

  public ChaveIdempotenciaReutilizadaException() {
    super(CodigoErro.CHAVE_IDEMPOTENCIA_REUTILIZADA, MENSAGEM);
  }
}
