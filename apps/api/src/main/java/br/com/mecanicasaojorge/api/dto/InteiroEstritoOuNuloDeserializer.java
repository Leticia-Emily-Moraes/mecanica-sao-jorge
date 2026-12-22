package br.com.mecanicasaojorge.api.dto;

import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;

/**
 * Aceita so inteiro JSON que cabe em {@code int}; decimal ({@code 1.5}, {@code 1.0}), inteiro
 * grande demais, texto, booleano, objeto e array viram {@code null} para o Bean Validation reportar
 * o campo (ADR-054). Usar apenas em campo com {@code @NotNull}. Nunca le nem registra o valor
 * recebido.
 */
public final class InteiroEstritoOuNuloDeserializer extends ValueDeserializer<Integer> {

  @Override
  public Integer deserialize(JsonParser parser, DeserializationContext contexto) {
    if (parser.currentToken() == JsonToken.VALUE_NUMBER_INT
        && parser.getNumberType() == JsonParser.NumberType.INT) {
      return parser.getIntValue();
    }
    parser.skipChildren();
    return null;
  }
}
