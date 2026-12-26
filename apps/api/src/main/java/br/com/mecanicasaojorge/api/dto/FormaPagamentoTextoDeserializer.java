package br.com.mecanicasaojorge.api.dto;

import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;

/**
 * Forma de pagamento lida como texto. Valor que nao e texto vira vazio, para o Bean Validation
 * responder "inválida" em vez de "obrigatória"; {@code null} e ausencia seguem como {@code null}.
 */
public final class FormaPagamentoTextoDeserializer extends ValueDeserializer<String> {

  @Override
  public String deserialize(JsonParser parser, DeserializationContext contexto) {
    if (parser.currentToken() == JsonToken.VALUE_STRING) {
      return parser.getString();
    }
    parser.skipChildren();
    return "";
  }
}
