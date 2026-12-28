package br.com.mecanicasaojorge.api.exception;

/** Data de lancamento manual depois de hoje: 400 no campo {@code data}, sem eco da data. */
public class DataLancamentoFuturaException extends CampoInvalidoException {

  public static final String MENSAGEM = "A data não pode ser futura";

  public DataLancamentoFuturaException() {
    super(CodigoErro.VALIDACAO_CAMPO, "data", null, MENSAGEM);
  }
}
