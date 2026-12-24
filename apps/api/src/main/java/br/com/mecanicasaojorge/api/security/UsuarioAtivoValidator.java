package br.com.mecanicasaojorge.api.security;

import br.com.mecanicasaojorge.api.repository.UsuarioRepository;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;

/**
 * Recusa o token cujo {@code sub} nao e o id de um usuario ativo (ADR-058). A recusa sai como o 401
 * comum, sem dizer o motivo e sem log do token ou do {@code sub}.
 */
final class UsuarioAtivoValidator implements OAuth2TokenValidator<Jwt> {

  private static final OAuth2Error TOKEN_RECUSADO = new OAuth2Error("invalid_token");

  private final UsuarioRepository usuarioRepository;

  UsuarioAtivoValidator(UsuarioRepository usuarioRepository) {
    this.usuarioRepository = usuarioRepository;
  }

  @Override
  public OAuth2TokenValidatorResult validate(Jwt token) {
    return isUsuarioAtivo(token.getSubject())
        ? OAuth2TokenValidatorResult.success()
        : OAuth2TokenValidatorResult.failure(TOKEN_RECUSADO);
  }

  private boolean isUsuarioAtivo(String subject) {
    if (subject == null) {
      return false;
    }
    try {
      return usuarioRepository.existsByIdAndAtivoTrue(Long.parseLong(subject));
    } catch (NumberFormatException ex) {
      return false;
    }
  }
}
