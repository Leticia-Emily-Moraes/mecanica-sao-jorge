package br.com.mecanicasaojorge.api.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;

import br.com.mecanicasaojorge.api.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.security.oauth2.jwt.Jwt;

class UsuarioAtivoValidatorTest {

  private final UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
  private final UsuarioAtivoValidator validator = new UsuarioAtivoValidator(usuarioRepository);

  @Test
  void shouldAcceptTokenWhenSubjectIsAnActiveUser() {
    given(usuarioRepository.existsByIdAndAtivoTrue(7L)).willReturn(true);

    assertThat(validator.validate(token("7")).hasErrors()).isFalse();
  }

  @Test
  void shouldRejectTokenWhenUserIsInactiveOrDoesNotExist() {
    given(usuarioRepository.existsByIdAndAtivoTrue(7L)).willReturn(false);

    assertThat(validator.validate(token("7")).hasErrors()).isTrue();
  }

  @ParameterizedTest
  @NullSource
  @ValueSource(strings = {"", "abc", "1.5", "99999999999999999999"})
  void shouldRejectTokenWithoutQueryingWhenSubjectIsNotAnId(String subject) {
    assertThat(validator.validate(token(subject)).hasErrors()).isTrue();
    verifyNoInteractions(usuarioRepository);
  }

  private static Jwt token(String subject) {
    Jwt.Builder builder = Jwt.withTokenValue("token-ficticio").header("alg", "HS256");
    if (subject != null) {
      builder.subject(subject);
    } else {
      builder.claim("perfil", "ADMIN");
    }
    return builder.build();
  }
}
