package br.com.mecanicasaojorge.api.exception;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Objects;

/**
 * Formato publico de erro (ADR-011, ADR-041): timestamp, status, erro, codigo, mensagem, path.
 * {@code codigo} e o contrato estavel; {@code mensagem} e texto para pessoa, fora do contrato.
 * {@code erros} acrescenta campo e chave i18n por erro (ADR-023) e vem sempre presente, vazio
 * quando nao ha erro de campo.
 */
public record ErrorResponse(
    OffsetDateTime timestamp,
    int status,
    String erro,
    CodigoErro codigo,
    String mensagem,
    String path,
    List<ErroCampo> erros) {

  public ErrorResponse {
    Objects.requireNonNull(codigo, "codigo");
    erros = erros == null ? List.of() : List.copyOf(erros);
  }
}
