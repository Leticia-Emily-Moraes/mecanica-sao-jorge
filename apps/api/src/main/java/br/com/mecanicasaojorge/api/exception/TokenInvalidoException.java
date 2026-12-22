package br.com.mecanicasaojorge.api.exception;

/**
 * Token assinado e valido, mas com {@code sub} que nao identifica usuario (nao numerico). Vira 401
 * NAO_AUTENTICADO. Mensagem fixa: nunca leva o valor do {@code sub}.
 */
public class TokenInvalidoException extends RuntimeException {

  private static final String MESSAGE = "Nao autenticado";

  public TokenInvalidoException() {
    super(MESSAGE);
  }
}
