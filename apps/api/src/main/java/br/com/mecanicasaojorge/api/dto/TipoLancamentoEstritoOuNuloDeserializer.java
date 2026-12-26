package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;

/**
 * Aceita so texto JSON igual, com a mesma caixa, a um nome de {@link TipoLancamento}; o resto vira
 * {@code null} para o Bean Validation reportar o campo. Usar apenas em campo com {@code @NotNull}.
 */
public final class TipoLancamentoEstritoOuNuloDeserializer
    extends ValueDeserializer<TipoLancamento> {

  @Override
  public TipoLancamento deserialize(JsonParser parser, DeserializationContext contexto) {
    if (parser.currentToken() == JsonToken.VALUE_STRING) {
      String texto = parser.getString();
      for (TipoLancamento tipo : TipoLancamento.values()) {
        if (tipo.name().equals(texto)) {
          return tipo;
        }
      }
      return null;
    }
    parser.skipChildren();
    return null;
  }
}
