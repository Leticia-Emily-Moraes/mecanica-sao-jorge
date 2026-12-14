package br.com.mecanicasaojorge.api.exception;

import java.util.List;

/**
 * Conflito com o estado atual de um recurso (ADR-020): vira 409 no handler global. A subclasse fixa
 * a mensagem e o {@link CodigoErro}; nao recebe causa nem dado da requisicao, porque a causa de
 * persistencia carrega o valor duplicado. Pode apontar o campo em conflito (campo e chave i18n
 * fixos, ADR-023).
 */
public abstract class ConflitoException extends RuntimeException {

  private final CodigoErro codigo;
  private final transient List<ErroCampo> erros;

  protected ConflitoException(CodigoErro codigo, String message) {
    this(codigo, message, List.of());
  }

  protected ConflitoException(CodigoErro codigo, String message, ErroCampo erro) {
    this(codigo, message, List.of(erro));
  }

  private ConflitoException(CodigoErro codigo, String message, List<ErroCampo> erros) {
    super(message, null, false, false);
    this.codigo = codigo;
    this.erros = erros;
  }

  public CodigoErro getCodigo() {
    return codigo;
  }

  public List<ErroCampo> getErros() {
    return erros;
  }
}
