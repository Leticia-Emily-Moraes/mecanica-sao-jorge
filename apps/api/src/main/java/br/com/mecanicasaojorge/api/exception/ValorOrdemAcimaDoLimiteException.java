package br.com.mecanicasaojorge.api.exception;

/** Soma dos itens acima do que cabe em DECIMAL(10,2) (422). */
public class ValorOrdemAcimaDoLimiteException extends AppError {

  public ValorOrdemAcimaDoLimiteException() {
    super(CodigoErro.OS_VALOR_ACIMA_DO_LIMITE, "Valor da OS acima do limite permitido");
  }
}
