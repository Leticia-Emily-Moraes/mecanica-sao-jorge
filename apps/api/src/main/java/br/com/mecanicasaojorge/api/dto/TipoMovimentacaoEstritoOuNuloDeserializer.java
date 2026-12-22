package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;

/**
 * Aceita so texto JSON igual, com a mesma caixa, a um nome de {@link TipoMovimentacao}; qualquer
 * outro valor (texto fora do enum, {@code "saida"}, numero, objeto, array) vira {@code null} para o
 * Bean Validation reportar o campo {@code tipo} (ADR-055, DC2). Usar apenas em campo com
 * {@code @NotNull}. Nunca le nem registra o valor recebido.
 */
public final class TipoMovimentacaoEstritoOuNuloDeserializer
    extends ValueDeserializer<TipoMovimentacao> {

  @Override
  public TipoMovimentacao deserialize(JsonParser parser, DeserializationContext contexto) {
    if (parser.currentToken() == JsonToken.VALUE_STRING) {
      String texto = parser.getString();
      for (TipoMovimentacao tipo : TipoMovimentacao.values()) {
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
