package br.com.mecanicasaojorge.api.exception;

/**
 * Ja existe peca, ativa ou inativa, com codigo equivalente (indice {@code uq_pecas_codigo},
 * ADR-049). Mensagem, campo e chave fixos: nunca levam o codigo informado.
 */
public class PecaCodigoDuplicadoException extends ConflitoException {

  public static final String MENSAGEM = "Codigo de peca ja cadastrado";
  public static final String CAMPO = "codigo";
  public static final String CHAVE = "peca.form.codigo.duplicado";

  public PecaCodigoDuplicadoException() {
    super(CodigoErro.PECA_CODIGO_DUPLICADO, MENSAGEM, new ErroCampo(CAMPO, CHAVE));
  }
}
