package br.com.mecanicasaojorge.api.exception;

/** Pagamento em parcela sem saldo (422). */
public class ParcelaQuitadaException extends AppError {

  public ParcelaQuitadaException() {
    super(CodigoErro.PARCELA_QUITADA, "Parcela já está quitada");
  }
}
