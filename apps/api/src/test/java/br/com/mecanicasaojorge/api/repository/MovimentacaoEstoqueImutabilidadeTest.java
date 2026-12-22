package br.com.mecanicasaojorge.api.repository;

import static org.assertj.core.api.Assertions.assertThat;

import br.com.mecanicasaojorge.api.entity.MovimentacaoEstoque;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.Repository;

/** ADR-053, regras 4 e 5: a aplicacao nao tem caminho de alteracao nem de exclusao. */
class MovimentacaoEstoqueImutabilidadeTest {

  @Test
  void shouldExposeOnlySaveAndHistoryQueryAndNoDeleteInRepository() {
    assertThat(MovimentacaoEstoqueRepository.class.getInterfaces())
        .containsExactly(Repository.class);
    assertThat(CrudRepository.class.isAssignableFrom(MovimentacaoEstoqueRepository.class))
        .isFalse();
    assertThat(Stream.of(MovimentacaoEstoqueRepository.class.getMethods()).map(Method::getName))
        .containsExactlyInAnyOrder("save", "findByPecaId");
  }

  @Test
  void shouldHaveNoPublicSetterInEntity() {
    assertThat(
            Stream.of(MovimentacaoEstoque.class.getMethods())
                .filter(m -> Modifier.isPublic(m.getModifiers()))
                .map(Method::getName)
                .filter(n -> n.startsWith("set")))
        .isEmpty();
  }
}
