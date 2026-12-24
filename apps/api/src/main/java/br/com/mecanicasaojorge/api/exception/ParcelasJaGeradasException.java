package br.com.mecanicasaojorge.api.exception;

import br.com.mecanicasaojorge.api.dto.ParcelasChaves;

/** A OS ja tem parcelas (409). */
public class ParcelasJaGeradasException extends ConflitoException {

  public ParcelasJaGeradasException() {
    super(
        CodigoErro.OS_PARCELAS_JA_GERADAS,
        "Parcelas já geradas para esta OS",
        new ErroCampo("parcelas", ParcelasChaves.JA_GERADAS));
  }
}
