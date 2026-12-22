package br.com.mecanicasaojorge.api.dto;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.annotation.JsonDeserialize;
import tools.jackson.databind.json.JsonMapper;

/** ADR-054: tipo errado vira nulo e o Bean Validation reporta o campo. */
class DesserializadorEstritoOuNuloTest {

  private static final JsonMapper MAPPER = JsonMapper.builder().build();

  record Corpo(
      @JsonDeserialize(using = TextoEstritoOuNuloDeserializer.class) String texto,
      @JsonDeserialize(using = DecimalEstritoOuNuloDeserializer.class) BigDecimal decimal,
      @JsonDeserialize(using = InteiroEstritoOuNuloDeserializer.class) Integer inteiro,
      String depois) {}

  private static Corpo ler(String campo, String valor) {
    return MAPPER.readValue("{\"" + campo + "\":" + valor + ",\"depois\":\"ok\"}", Corpo.class);
  }

  @Test
  void shouldReadExpectedTypes() {
    Corpo corpo =
        MAPPER.readValue(
            "{\"texto\":\"a\",\"decimal\":18.50,\"inteiro\":5,\"depois\":\"ok\"}", Corpo.class);

    assertThat(corpo.texto()).isEqualTo("a");
    assertThat(corpo.decimal()).isEqualByComparingTo("18.50");
    assertThat(corpo.inteiro()).isEqualTo(5);
  }

  @Test
  void shouldAcceptJsonIntegerAsDecimal() {
    assertThat(ler("decimal", "18").decimal()).isEqualByComparingTo("18");
  }

  @ParameterizedTest
  @ValueSource(strings = {"123", "1.5", "true", "{\"a\":[1]}", "[1,2]"})
  void shouldReturnNullForTextWhenTokenIsNotString(String valor) {
    Corpo corpo = ler("texto", valor);

    assertThat(corpo.texto()).isNull();
    assertThat(corpo.depois()).isEqualTo("ok");
  }

  @ParameterizedTest
  @ValueSource(strings = {"\"18.50\"", "\"abc\"", "true", "{\"a\":[1]}", "[1,2]"})
  void shouldReturnNullForDecimalWhenTokenIsNotNumber(String valor) {
    Corpo corpo = ler("decimal", valor);

    assertThat(corpo.decimal()).isNull();
    assertThat(corpo.depois()).isEqualTo("ok");
  }

  @ParameterizedTest
  @ValueSource(strings = {"1.5", "1.0", "2147483648", "\"5\"", "true", "{\"a\":[1]}", "[1,2]"})
  void shouldReturnNullForIntegerWhenTokenIsNotIntFittingInt(String valor) {
    Corpo corpo = ler("inteiro", valor);

    assertThat(corpo.inteiro()).isNull();
    assertThat(corpo.depois()).isEqualTo("ok");
  }

  @Test
  void shouldKeepNullWhenJsonNullIsSent() {
    assertThat(ler("inteiro", "null").inteiro()).isNull();
  }

  /** Regra 2 do ADR-054: o desserializador so pode anotar campo obrigatorio. */
  @Test
  void shouldAnnotateOnlyRequiredComponentsWithStrictDeserializers() {
    List<Class<?>> estritos =
        List.of(
            TextoEstritoOuNuloDeserializer.class,
            DecimalEstritoOuNuloDeserializer.class,
            InteiroEstritoOuNuloDeserializer.class);

    List<Field> campos = List.of(PecaRequest.class.getDeclaredFields());
    List<Field> componentes =
        campos.stream().filter(c -> !Modifier.isStatic(c.getModifiers())).toList();

    List<Field> invalidos =
        componentes.stream()
            .filter(
                c -> {
                  JsonDeserialize anotacao = c.getAnnotation(JsonDeserialize.class);
                  return anotacao != null && estritos.contains(anotacao.using());
                })
            .filter(
                c ->
                    !c.isAnnotationPresent(NotNull.class) && !c.isAnnotationPresent(NotBlank.class))
            .toList();

    assertThat(invalidos).isEmpty();
    assertThat(componentes)
        .hasSize(6)
        .allSatisfy(
            c -> assertThat(c.getAnnotation(JsonDeserialize.class)).as(c.getName()).isNotNull());
  }
}
