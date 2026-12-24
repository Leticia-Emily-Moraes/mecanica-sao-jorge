package br.com.mecanicasaojorge.api.dto;

import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;

/**
 * Identificador: aceita so inteiro JSON que cabe em {@code long}. Decimal ({@code 1.5} seria
 * truncado para 1 e apontaria outro registro), texto, booleano, objeto e array viram {@code null}
 * para o Bean Validation reportar o campo. Usar apenas em campo com {@code @NotNull}. Nunca le nem
 * registra o valor recusado.
 */
public final class IdEstritoOuNuloDeserializer extends ValueDeserializer<Long> {

  @Override
  public Long deserialize(JsonParser parser, DeserializationContext contexto) {
    if (parser.currentToken() == JsonToken.VALUE_NUMBER_INT
        && parser.getNumberType() != JsonParser.NumberType.BIG_INTEGER) {
      return parser.getLongValue();
    }
    parser.skipChildren();
    return null;
  }
}
