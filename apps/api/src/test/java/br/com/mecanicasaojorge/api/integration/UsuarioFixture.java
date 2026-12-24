package br.com.mecanicasaojorge.api.integration;

import org.springframework.jdbc.core.JdbcTemplate;

/** Usuario ficticio para token assinado no teste: sem usuario ativo, o ADR-058 responde 401. */
final class UsuarioFixture {

  private UsuarioFixture() {}

  static void garantirAtivo(JdbcTemplate jdbcTemplate, long id) {
    jdbcTemplate.update(
        "INSERT INTO usuarios (id, nome, email, senha_hash, perfil) VALUES "
            + "(?, 'Usuario Ficticio', ?, 'sem-login', 'ADMIN') "
            + "ON DUPLICATE KEY UPDATE ativo = TRUE",
        id,
        "usuario" + id + "@example.com");
  }
}
