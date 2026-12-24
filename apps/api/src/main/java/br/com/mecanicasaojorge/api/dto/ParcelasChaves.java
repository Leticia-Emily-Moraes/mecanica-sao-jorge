package br.com.mecanicasaojorge.api.dto;

import java.util.Map;

/**
 * Chaves i18n dos erros de parcelas (F21) e o texto em portugues das chaves de validacao. A chave
 * vai em {@code erros[].chave} e o texto em {@code mensagem}.
 */
public final class ParcelasChaves {

  public static final String NUMERO_INVALIDO = "os.parcelas.form.numeroParcelas.invalido";
  public static final String PERIODICIDADE_INVALIDA = "os.parcelas.form.periodicidade.invalida";
  public static final String DIA_FAIXA = "os.parcelas.form.diaVencimento.faixa";
  public static final String DIA_OBRIGATORIO = "os.parcelas.form.diaVencimento.obrigatorio";
  public static final String DIA_PROIBIDO = "os.parcelas.form.diaVencimento.proibido";

  public static final String STATUS_INVALIDO = "os.parcelas.status_invalido";
  public static final String JA_GERADAS = "os.parcelas.ja_geradas";
  public static final String TOTAL_ZERO = "os.parcelas.total_zero";

  private static final Map<String, String> TEXTOS =
      Map.of(
          NUMERO_INVALIDO,
          "O número de parcelas deve ser um inteiro de 1 a 12",
          PERIODICIDADE_INVALIDA,
          "A periodicidade deve ser MENSAL ou SEMANAL",
          DIA_FAIXA,
          "O dia de vencimento deve ser um inteiro de 1 a 31",
          DIA_OBRIGATORIO,
          "Informe o dia de vencimento das parcelas mensais",
          DIA_PROIBIDO,
          "Parcelas semanais não aceitam dia de vencimento");

  private ParcelasChaves() {}

  /** Texto da chave; a propria mensagem quando ela nao e deste catalogo. */
  public static String texto(String mensagem) {
    return mensagem == null ? null : TEXTOS.getOrDefault(mensagem, mensagem);
  }
}
