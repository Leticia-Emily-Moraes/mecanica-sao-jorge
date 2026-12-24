package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.Periodicidade;
import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;

/**
 * Aceita so texto JSON igual a um nome de {@link Periodicidade}; qualquer outro valor vira {@code
 * null} para o {@code @NotNull} reportar o campo. Nunca registra o valor recebido.
 */
public final class PeriodicidadeEstritaOuNulaDeserializer extends ValueDeserializer<Periodicidade> {

  @Override
  public Periodicidade deserialize(JsonParser parser, DeserializationContext contexto) {
    if (parser.currentToken() == JsonToken.VALUE_STRING) {
      String texto = parser.getString();
      for (Periodicidade periodicidade : Periodicidade.values()) {
        if (periodicidade.name().equals(texto)) {
          return periodicidade;
        }
      }
      return null;
    }
    parser.skipChildren();
    return null;
  }
}
