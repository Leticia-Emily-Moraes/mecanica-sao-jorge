package br.com.mecanicasaojorge.api.exception;

/**
 * Ja existe servico, ativo ou inativo, com nome equivalente (indice {@code uk_servicos_nome},
 * ADR-048). Mensagem, campo e chave fixos: nunca levam o nome informado.
 */
public class ServicoNomeDuplicadoException extends ConflitoException {

  public static final String MENSAGEM = "Servico ja cadastrado com este nome";
  public static final String CAMPO = "nome";
  public static final String CHAVE = "servico.form.nome.duplicado";

  public ServicoNomeDuplicadoException() {
    super(CodigoErro.SERVICO_NOME_DUPLICADO, MENSAGEM, new ErroCampo(CAMPO, CHAVE));
  }
}
