package br.com.mecanicasaojorge.api.exception;

/** Veiculo existe, mas e de outro cliente: regra de negocio, 422. Mensagem fixa, sem ids. */
public class VeiculoDeOutroClienteException extends AppError {

  private static final String MESSAGE = "Veículo não pertence ao cliente informado";

  public VeiculoDeOutroClienteException() {
    super(CodigoErro.VEICULO_DE_OUTRO_CLIENTE, MESSAGE);
  }
}
