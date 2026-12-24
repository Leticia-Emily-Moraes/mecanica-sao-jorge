package br.com.mecanicasaojorge.api.exception;

/** Previsao de entrega anterior a hoje: 400 no campo {@code previsaoEntrega}, sem eco da data. */
public class PrevisaoEntregaNoPassadoException extends CampoInvalidoException {

  public static final String MENSAGEM = "A previsão de entrega não pode ser anterior a hoje";
  public static final String CAMPO = "previsaoEntrega";
  public static final String CHAVE = "os.form.previsaoEntrega.passada";

  public PrevisaoEntregaNoPassadoException() {
    super(CodigoErro.VALIDACAO_CAMPO, CAMPO, CHAVE, MENSAGEM);
  }
}
