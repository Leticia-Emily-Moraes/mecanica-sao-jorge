package br.com.mecanicasaojorge.api.exception;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.validation.FieldError;

class ErrosDeCampoTest {

  private static FieldError erro(String campo, String mensagem) {
    return new FieldError("servicoRequest", campo, mensagem);
  }

  @Test
  void shouldKeepOneErrorWhenSameFieldAndSameKeyRepeat() {
    List<ErroCampo> erros =
        GlobalExceptionHandler.errosDeCampo(
            List.of(
                erro("tempoEstimadoHoras", "servico.form.tempoEstimadoHoras.invalido"),
                erro("tempoEstimadoHoras", "servico.form.tempoEstimadoHoras.invalido")));

    assertThat(erros)
        .containsExactly(
            new ErroCampo("tempoEstimadoHoras", "servico.form.tempoEstimadoHoras.invalido"));
  }

  @Test
  void shouldKeepTheErrorWithKeyWhenOtherHasNoKey() {
    List<ErroCampo> erros =
        GlobalExceptionHandler.errosDeCampo(
            List.of(erro("nome", "texto livre"), erro("nome", "servico.form.nome.tamanho")));

    assertThat(erros).containsExactly(new ErroCampo("nome", "servico.form.nome.tamanho"));
  }

  @Test
  void shouldReturnNullKeyWhenNoMessageHasKeyFormat() {
    List<ErroCampo> erros =
        GlobalExceptionHandler.errosDeCampo(List.of(erro("nome", "texto livre")));

    assertThat(erros).containsExactly(new ErroCampo("nome", null));
  }

  @Test
  void shouldSortByFieldAcrossDifferentFields() {
    List<ErroCampo> erros =
        GlobalExceptionHandler.errosDeCampo(List.of(erro("valor", "a.b.c"), erro("nome", "a.b.d")));

    assertThat(erros).extracting(ErroCampo::campo).containsExactly("nome", "valor");
  }
}
