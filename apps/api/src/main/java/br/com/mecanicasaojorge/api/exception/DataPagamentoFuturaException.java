package br.com.mecanicasaojorge.api.exception;

/** Data de pagamento depois de hoje: 400 no campo {@code data}, sem chave e sem eco da data. */
public class DataPagamentoFuturaException extends CampoInvalidoException {

  public static final String MENSAGEM = "Data do pagamento não pode ser futura";

  public DataPagamentoFuturaException() {
    super(CodigoErro.VALIDACAO_CAMPO, "data", null, MENSAGEM);
  }
}
