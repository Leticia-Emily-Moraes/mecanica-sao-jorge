package br.com.mecanicasaojorge.api.exception;

/**
 * Parametro de filtro ou de paginacao recusado: 400 {@code PARAMETRO_INVALIDO}, com a chave i18n em
 * {@code erros[]} e o texto em portugues na mensagem. Nunca leva o valor rejeitado.
 */
public class FiltroInvalidoException extends CampoInvalidoException {

  public static final String PERIODO_INVERTIDO = "financeiro.filtro.periodo.invertido";
  public static final String PAGINA_INVALIDA = "financeiro.filtro.page.invalida";
  public static final String TAMANHO_INVALIDO = "financeiro.filtro.size.invalido";
  public static final String DATA_INVALIDA = "filtro.data.formato";

  public FiltroInvalidoException(String parametro, String chave, String mensagem) {
    super(CodigoErro.PARAMETRO_INVALIDO, parametro, chave, mensagem);
  }

  /** Mesmo texto para a data que nao converte e para a que passa do teto aceito. */
  public static String mensagemDeData(String parametro) {
    return "Parâmetro " + parametro + " inválido: use o formato yyyy-MM-dd";
  }
}
