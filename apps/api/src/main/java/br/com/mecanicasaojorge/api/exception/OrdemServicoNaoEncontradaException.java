package br.com.mecanicasaojorge.api.exception;

/** OS inexistente (404). */
public class OrdemServicoNaoEncontradaException extends RecursoNaoEncontradoException {

  public OrdemServicoNaoEncontradaException() {
    super(CodigoErro.ORDEM_SERVICO_NAO_ENCONTRADA, "Ordem de serviço não encontrada");
  }
}
