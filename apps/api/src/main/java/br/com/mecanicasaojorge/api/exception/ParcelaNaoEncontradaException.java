package br.com.mecanicasaojorge.api.exception;

/** Parcela inexistente (404). */
public class ParcelaNaoEncontradaException extends RecursoNaoEncontradoException {

  public ParcelaNaoEncontradaException() {
    super(CodigoErro.PARCELA_NAO_ENCONTRADA, "Parcela não encontrada");
  }
}
