package br.com.mecanicasaojorge.api.exception;

/** A vaga ja tem outro veiculo: e preciso liberar antes. */
public class VagaOcupadaException extends ConflitoException {

  public static final String MENSAGEM = "Vaga já ocupada. Libere a vaga antes de ocupar";

  public VagaOcupadaException() {
    super(CodigoErro.VAGA_OCUPADA, MENSAGEM);
  }
}
