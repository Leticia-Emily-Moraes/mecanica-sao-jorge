package br.com.mecanicasaojorge.api.exception;

import java.util.List;
import lombok.Getter;

/**
 * Base para erros de dominio. Cada feature cria sua propria subclasse com um {@link CodigoErro}
 * estavel (ex.: {@code CLIENTE_NAO_ENCONTRADO}) e uma mensagem acionavel em portugues.
 */
@Getter
public abstract class AppError extends RuntimeException {

  private final CodigoErro codigo;
  private final transient List<ErroCampo> erros;

  protected AppError(CodigoErro codigo, String message) {
    super(message);
    this.codigo = codigo;
    this.erros = List.of();
  }

  /** Erro de regra que aponta o atributo e a chave i18n. */
  protected AppError(CodigoErro codigo, String message, ErroCampo erro) {
    super(message);
    this.codigo = codigo;
    this.erros = List.of(erro);
  }
}
