package br.com.mecanicasaojorge.api.dto;

import java.time.DateTimeException;
import java.time.LocalDate;
import java.util.regex.Pattern;
import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;

/**
 * Data opcional so no formato exato {@code AAAA-MM-DD}. Texto vazio, numero, data e hora ou dia
 * inexistente tornam o corpo invalido: um {@code null} aqui seria trocado por "hoje" sem aviso.
 */
public final class DataIsoEstritaDeserializer extends ValueDeserializer<LocalDate> {

  private static final Pattern FORMATO = Pattern.compile("\\d{4}-\\d{2}-\\d{2}");

  /** Menor ano do tipo {@code DATE} do MySQL. */
  private static final int ANO_MINIMO = 1000;

  private static final String FORA_DO_FORMATO = "data fora do formato AAAA-MM-DD";

  @Override
  public LocalDate deserialize(JsonParser parser, DeserializationContext contexto) {
    if (parser.currentToken() == JsonToken.VALUE_STRING) {
      String texto = parser.getString();
      if (FORMATO.matcher(texto).matches()) {
        LocalDate data = interpretar(texto);
        if (data != null && data.getYear() >= ANO_MINIMO) {
          return data;
        }
      }
    }
    return contexto.reportInputMismatch(LocalDate.class, FORA_DO_FORMATO);
  }

  private static LocalDate interpretar(String texto) {
    try {
      return LocalDate.parse(texto);
    } catch (DateTimeException diaInexistente) {
      return null;
    }
  }
}
