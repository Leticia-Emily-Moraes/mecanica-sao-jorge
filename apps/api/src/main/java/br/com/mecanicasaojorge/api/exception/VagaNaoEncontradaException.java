package br.com.mecanicasaojorge.api.exception;

/** Vaga inexistente para o id pedido (ADR-019). Mensagem fixa, sem o id. */
public class VagaNaoEncontradaException extends RecursoNaoEncontradoException {

  public VagaNaoEncontradaException() {
    super(CodigoErro.VAGA_NAO_ENCONTRADA, "Vaga não encontrada");
  }
}
