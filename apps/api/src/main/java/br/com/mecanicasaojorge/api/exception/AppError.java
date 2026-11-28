package br.com.mecanicasaojorge.api.exception;

import lombok.Getter;

/**
 * Base para erros de dominio. Cada feature cria sua propria subclasse com um {@link CodigoErro}
 * estavel (ex.: {@code CLIENTE_NAO_ENCONTRADO}) e uma mensagem acionavel em portugues.
 */
@Getter
public abstract class AppError extends RuntimeException {

  private final CodigoErro codigo;

  protected AppError(CodigoErro codigo, String message) {
    super(message);
    this.codigo = codigo;
  }
}
