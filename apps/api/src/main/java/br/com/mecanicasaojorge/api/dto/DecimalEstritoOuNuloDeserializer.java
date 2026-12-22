package br.com.mecanicasaojorge.api.dto;

import java.math.BigDecimal;
import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;

/**
 * Aceita so numero JSON (inteiro ou decimal); texto, booleano, objeto e array viram {@code null}
 * para o Bean Validation reportar o campo (ADR-054). Usar apenas em campo com {@code @NotNull}.
 * Nunca le nem registra o valor recebido.
 */
public final class DecimalEstritoOuNuloDeserializer extends ValueDeserializer<BigDecimal> {

  @Override
  public BigDecimal deserialize(JsonParser parser, DeserializationContext contexto) {
    JsonToken token = parser.currentToken();
    if (token == JsonToken.VALUE_NUMBER_INT || token == JsonToken.VALUE_NUMBER_FLOAT) {
      return parser.getDecimalValue();
    }
    parser.skipChildren();
    return null;
  }
}
