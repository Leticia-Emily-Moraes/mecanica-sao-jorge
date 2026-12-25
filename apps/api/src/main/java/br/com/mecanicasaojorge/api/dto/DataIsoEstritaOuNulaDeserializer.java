package br.com.mecanicasaojorge.api.dto;

import java.time.DateTimeException;
import java.time.LocalDate;
import java.util.regex.Pattern;
import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;

/**
 * Data so no formato exato {@code AAAA-MM-DD}; formato errado, outro tipo ou dia inexistente viram
 * {@code null} para o Bean Validation reportar o campo. Usar apenas em campo com {@code @NotNull}.
 */
public final class DataIsoEstritaOuNulaDeserializer extends ValueDeserializer<LocalDate> {

  private static final Pattern FORMATO = Pattern.compile("\\d{4}-\\d{2}-\\d{2}");

  /** Menor ano do tipo {@code DATE} do MySQL. */
  private static final int ANO_MINIMO = 1000;

  @Override
  public LocalDate deserialize(JsonParser parser, DeserializationContext contexto) {
    if (parser.currentToken() != JsonToken.VALUE_STRING) {
      parser.skipChildren();
      return null;
    }
    String texto = parser.getString();
    if (!FORMATO.matcher(texto).matches()) {
      return null;
    }
    try {
      LocalDate data = LocalDate.parse(texto);
      return data.getYear() >= ANO_MINIMO ? data : null;
    } catch (DateTimeException diaInexistente) {
      return null;
    }
  }
}
