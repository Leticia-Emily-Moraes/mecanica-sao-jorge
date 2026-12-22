package br.com.mecanicasaojorge.api.exception;

/**
 * Entrada invalida que so o service consegue julgar (depende do tipo ou do saldo): vira 400 com o
 * {@link CodigoErro} da excecao ({@code VALIDACAO_CAMPO} por padrao). Mensagem igual a chave i18n,
 * fixa, sem o valor rejeitado (ADR-023, ADR-055).
 */
public class CampoInvalidoException extends RuntimeException {

  private final CodigoErro codigo;
  private final transient ErroCampo erro;

  public CampoInvalidoException(String campo, String chave) {
    this(CodigoErro.VALIDACAO_CAMPO, campo, chave, chave);
  }

  protected CampoInvalidoException(CodigoErro codigo, String campo, String chave, String mensagem) {
    super(mensagem, null, false, false);
    this.codigo = codigo;
    this.erro = new ErroCampo(campo, chave);
  }

  public CodigoErro getCodigo() {
    return codigo;
  }

  public ErroCampo getErro() {
    return erro;
  }
}
