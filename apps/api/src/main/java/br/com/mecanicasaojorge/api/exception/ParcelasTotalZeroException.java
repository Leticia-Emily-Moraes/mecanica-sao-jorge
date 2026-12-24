package br.com.mecanicasaojorge.api.exception;

import br.com.mecanicasaojorge.api.dto.ParcelasChaves;

/** OS sem valor a parcelar (422). */
public class ParcelasTotalZeroException extends AppError {

  public ParcelasTotalZeroException() {
    super(
        CodigoErro.OS_PARCELAS_TOTAL_ZERO,
        "OS com total zero não pode gerar parcelas",
        new ErroCampo("valorTotal", ParcelasChaves.TOTAL_ZERO));
  }
}
