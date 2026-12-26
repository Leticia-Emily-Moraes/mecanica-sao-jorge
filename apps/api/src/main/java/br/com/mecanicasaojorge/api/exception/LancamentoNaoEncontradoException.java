package br.com.mecanicasaojorge.api.exception;

/** Lancamento financeiro inexistente (404). */
public class LancamentoNaoEncontradoException extends RecursoNaoEncontradoException {

  public LancamentoNaoEncontradoException() {
    super(CodigoErro.LANCAMENTO_NAO_ENCONTRADO, "Lançamento não encontrado");
  }
}
