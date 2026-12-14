package br.com.mecanicasaojorge.api.config;

import org.springframework.boot.jackson.autoconfigure.JsonMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import tools.jackson.databind.MapperFeature;
import tools.jackson.databind.cfg.CoercionAction;
import tools.jackson.databind.cfg.CoercionInputShape;
import tools.jackson.databind.type.LogicalType;

/**
 * Tipo JSON estrito em toda a API (ADR-051, regra 1). Texto em campo numerico ou booleano, e numero
 * ou booleano em campo de texto, falham na leitura e saem como 400 {@code CORPO_INVALIDO}. Inteiro
 * JSON em {@code BigDecimal} continua aceito: e numero, nao coercao.
 */
@Configuration(proxyBeanMethods = false)
public class JacksonConfig {

  @Bean
  JsonMapperBuilderCustomizer tipoJsonEstrito() {
    return builder -> {
      builder.disable(MapperFeature.ALLOW_COERCION_OF_SCALARS);
      builder.withCoercionConfig(
          LogicalType.Textual,
          config -> {
            config.setCoercion(CoercionInputShape.Integer, CoercionAction.Fail);
            config.setCoercion(CoercionInputShape.Float, CoercionAction.Fail);
            config.setCoercion(CoercionInputShape.Boolean, CoercionAction.Fail);
          });
      for (LogicalType tipo :
          new LogicalType[] {LogicalType.Integer, LogicalType.Float, LogicalType.Boolean}) {
        builder.withCoercionConfig(
            tipo, config -> config.setCoercion(CoercionInputShape.String, CoercionAction.Fail));
      }
    };
  }
}
