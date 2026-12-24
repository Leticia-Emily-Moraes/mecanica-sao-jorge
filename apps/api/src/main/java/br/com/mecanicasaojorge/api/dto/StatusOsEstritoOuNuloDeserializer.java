package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.StatusOS;
import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;

/**
 * Aceita so texto JSON igual, com a mesma caixa, a um nome de {@link StatusOS}; qualquer outro
 * valor (texto fora do enum, numero, objeto, array) vira {@code null} para o Bean Validation
 * reportar o campo {@code status} (ADR-061, regra 6). Usar apenas em campo com {@code @NotNull}.
 * Nunca le nem registra o valor recebido.
 */
public final class StatusOsEstritoOuNuloDeserializer extends ValueDeserializer<StatusOS> {

  @Override
  public StatusOS deserialize(JsonParser parser, DeserializationContext contexto) {
    if (parser.currentToken() == JsonToken.VALUE_STRING) {
      String texto = parser.getString();
      for (StatusOS status : StatusOS.values()) {
        if (status.name().equals(texto)) {
          return status;
        }
      }
      return null;
    }
    parser.skipChildren();
    return null;
  }
}
