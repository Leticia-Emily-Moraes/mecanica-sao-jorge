package br.com.mecanicasaojorge.api.dto;

import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;

/**
 * Dia de vencimento e opcional, entao valor de tipo errado nao pode virar {@code null} (seria lido
 * como ausente): vira {@link #INVALIDO}, fora da faixa, e o Bean Validation reporta o campo. O
 * {@code null} do JSON continua ausente. Nunca registra o valor recebido.
 */
public final class DiaVencimentoDeserializer extends ValueDeserializer<Integer> {

  static final int INVALIDO = 0;

  @Override
  public Integer deserialize(JsonParser parser, DeserializationContext contexto) {
    if (parser.currentToken() == JsonToken.VALUE_NUMBER_INT
        && parser.getNumberType() == JsonParser.NumberType.INT) {
      return parser.getIntValue();
    }
    parser.skipChildren();
    return INVALIDO;
  }
}
