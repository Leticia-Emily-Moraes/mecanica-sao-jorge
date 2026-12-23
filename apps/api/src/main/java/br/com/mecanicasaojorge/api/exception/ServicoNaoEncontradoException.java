package br.com.mecanicasaojorge.api.exception;

/** Servico inexistente para o id pedido (ADR-019, ADR-055). Mensagem fixa, sem o id. */
public class ServicoNaoEncontradoException extends RecursoNaoEncontradoException {

  private static final String MESSAGE = "Servico nao encontrado";

  public ServicoNaoEncontradoException() {
    super(CodigoErro.SERVICO_NAO_ENCONTRADO, MESSAGE);
  }
}
