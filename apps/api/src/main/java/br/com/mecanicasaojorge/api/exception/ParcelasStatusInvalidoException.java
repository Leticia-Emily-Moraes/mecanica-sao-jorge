package br.com.mecanicasaojorge.api.exception;

import br.com.mecanicasaojorge.api.dto.ParcelasChaves;

/** OS fora de FINALIZADA ou ENTREGUE (409). */
public class ParcelasStatusInvalidoException extends ConflitoException {

  public ParcelasStatusInvalidoException() {
    super(
        CodigoErro.OS_PARCELAS_STATUS_INVALIDO,
        "A OS precisa estar FINALIZADA ou ENTREGUE para gerar parcelas",
        new ErroCampo("status", ParcelasChaves.STATUS_INVALIDO));
  }
}
