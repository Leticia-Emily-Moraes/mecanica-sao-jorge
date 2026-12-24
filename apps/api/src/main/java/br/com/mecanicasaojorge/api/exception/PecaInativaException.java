package br.com.mecanicasaojorge.api.exception;

/** Inclusao de peca inativa (422). */
public class PecaInativaException extends AppError {

  public PecaInativaException() {
    super(CodigoErro.PECA_INATIVA, "Peça inativa");
  }
}
