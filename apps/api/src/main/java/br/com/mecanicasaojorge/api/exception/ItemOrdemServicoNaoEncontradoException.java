package br.com.mecanicasaojorge.api.exception;

/** Item inexistente ou de outra OS, sem distinguir os dois (404). */
public class ItemOrdemServicoNaoEncontradoException extends RecursoNaoEncontradoException {

  public ItemOrdemServicoNaoEncontradoException() {
    super(CodigoErro.OS_ITEM_NAO_ENCONTRADO, "Item não encontrado nesta OS");
  }
}
