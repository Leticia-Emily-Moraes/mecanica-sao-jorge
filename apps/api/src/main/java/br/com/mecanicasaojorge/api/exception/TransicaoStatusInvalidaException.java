package br.com.mecanicasaojorge.api.exception;

/**
 * Par de status fora da matriz (422, pelo handler de {@link AppError}). A mensagem e fixa: nao cita
 * origem, destino nem dado da OS.
 */
public class TransicaoStatusInvalidaException extends AppError {

  public TransicaoStatusInvalidaException() {
    super(CodigoErro.OS_TRANSICAO_INVALIDA, "Transição de status inválida");
  }
}
