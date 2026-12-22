package br.com.mecanicasaojorge.api.exception;

/** Peca inexistente para o id pedido (ADR-019, ADR-055). Mensagem fixa, sem o id. */
public class PecaNaoEncontradaException extends RecursoNaoEncontradoException {

  private static final String MESSAGE = "Peca nao encontrada";

  public PecaNaoEncontradaException() {
    super(CodigoErro.PECA_NAO_ENCONTRADA, MESSAGE);
  }
}
