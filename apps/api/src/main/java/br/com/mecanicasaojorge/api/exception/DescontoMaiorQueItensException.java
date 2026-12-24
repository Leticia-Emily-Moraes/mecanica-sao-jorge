package br.com.mecanicasaojorge.api.exception;

/** Desconto acima da soma dos itens (422). */
public class DescontoMaiorQueItensException extends AppError {

  public DescontoMaiorQueItensException() {
    super(CodigoErro.OS_DESCONTO_MAIOR_QUE_ITENS, "Desconto maior que o total dos itens");
  }
}
