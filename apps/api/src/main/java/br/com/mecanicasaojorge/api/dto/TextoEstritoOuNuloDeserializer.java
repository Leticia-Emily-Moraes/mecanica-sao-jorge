package br.com.mecanicasaojorge.api.dto;

import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;

/**
 * Aceita so texto JSON; qualquer outro tipo vira {@code null} para o Bean Validation reportar o
 * campo (ADR-054). Usar apenas em campo com {@code @NotNull} ou {@code @NotBlank}. Nunca le nem
 * registra o valor recebido.
 */
public final class TextoEstritoOuNuloDeserializer extends ValueDeserializer<String> {

  @Override
  public String deserialize(JsonParser parser, DeserializationContext contexto) {
    if (parser.currentToken() == JsonToken.VALUE_STRING) {
      return parser.getString();
    }
    parser.skipChildren();
    return null;
  }
}
