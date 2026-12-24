package br.com.mecanicasaojorge.api.exception;

/** Inclusao de servico inativo (422). */
public class ServicoInativoException extends AppError {

  public ServicoInativoException() {
    super(CodigoErro.SERVICO_INATIVO, "Serviço inativo");
  }
}
