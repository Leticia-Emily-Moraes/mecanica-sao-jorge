package br.com.mecanicasaojorge.api.exception;

/** Peca sem saldo para o item da OS: 422, diferente da movimentacao manual (ADR-059, regra 9). */
public class EstoqueInsuficienteNaOrdemException extends AppError {

  public EstoqueInsuficienteNaOrdemException() {
    super(CodigoErro.ESTOQUE_INSUFICIENTE, "Estoque insuficiente");
  }
}
