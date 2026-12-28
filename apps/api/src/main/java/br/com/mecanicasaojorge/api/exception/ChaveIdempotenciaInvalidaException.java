package br.com.mecanicasaojorge.api.exception;

/** Cabecalho {@code Idempotency-Key} que nao e um UUID: 400, sem eco do valor. */
public class ChaveIdempotenciaInvalidaException extends CampoInvalidoException {

  public static final String MENSAGEM = "O cabeçalho Idempotency-Key deve ser um UUID";

  public ChaveIdempotenciaInvalidaException() {
    super(CodigoErro.VALIDACAO_CAMPO, "Idempotency-Key", null, MENSAGEM);
  }
}
