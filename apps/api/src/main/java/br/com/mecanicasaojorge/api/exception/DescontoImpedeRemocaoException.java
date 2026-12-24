package br.com.mecanicasaojorge.api.exception;

/** Remocao que deixaria o desconto acima da soma dos itens (422). */
public class DescontoImpedeRemocaoException extends AppError {

  public DescontoImpedeRemocaoException() {
    super(CodigoErro.OS_DESCONTO_IMPEDE_REMOCAO, "Reduza o desconto antes de remover o item");
  }
}
