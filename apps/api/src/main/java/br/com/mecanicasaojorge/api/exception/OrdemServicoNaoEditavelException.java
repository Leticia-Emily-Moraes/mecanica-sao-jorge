package br.com.mecanicasaojorge.api.exception;

/** Status que nao aceita mudanca de itens ou desconto (409). */
public class OrdemServicoNaoEditavelException extends ConflitoException {

  public OrdemServicoNaoEditavelException() {
    super(CodigoErro.OS_STATUS_NAO_EDITAVEL, "OS não pode ser alterada no status atual");
  }
}
