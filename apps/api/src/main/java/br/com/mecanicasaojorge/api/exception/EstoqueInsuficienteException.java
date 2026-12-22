package br.com.mecanicasaojorge.api.exception;

/**
 * Saida maior que o saldo da peca (ADR-055, DC1): vira 400 {@code ESTOQUE_INSUFICIENTE} no campo
 * {@code quantidade}. Repetir o pedido da o mesmo resultado, entao nao e conflito de concorrencia.
 * Mensagem, campo e chave fixos, sem eco da quantidade pedida nem do saldo.
 */
public class EstoqueInsuficienteException extends CampoInvalidoException {

  public static final String MENSAGEM = "Estoque insuficiente para a saida";
  public static final String CAMPO = "quantidade";
  public static final String CHAVE = "movimentacao.form.quantidade.insuficiente";

  public EstoqueInsuficienteException() {
    super(CodigoErro.ESTOQUE_INSUFICIENTE, CAMPO, CHAVE, MENSAGEM);
  }
}
