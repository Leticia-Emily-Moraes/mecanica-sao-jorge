package br.com.mecanicasaojorge.api.exception;

/** Pagamento maior que o saldo da parcela (422). Nao carrega os valores. */
public class PagamentoExcedeSaldoException extends AppError {

  public PagamentoExcedeSaldoException() {
    super(CodigoErro.PAGAMENTO_EXCEDE_SALDO, "Valor do pagamento excede o saldo da parcela");
  }
}
