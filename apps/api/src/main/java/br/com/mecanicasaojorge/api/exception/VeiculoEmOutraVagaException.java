package br.com.mecanicasaojorge.api.exception;

/** O veiculo ja esta em outra vaga (indice {@code uk_vagas_veiculo}). */
public class VeiculoEmOutraVagaException extends ConflitoException {

  public static final String MENSAGEM = "Veículo já está em outra vaga";

  public VeiculoEmOutraVagaException() {
    super(CodigoErro.VEICULO_EM_OUTRA_VAGA, MENSAGEM);
  }
}
