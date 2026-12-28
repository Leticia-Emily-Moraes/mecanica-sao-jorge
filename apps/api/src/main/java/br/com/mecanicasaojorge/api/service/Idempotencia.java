package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.exception.ChaveIdempotenciaInvalidaException;
import br.com.mecanicasaojorge.api.exception.ChaveIdempotenciaReutilizadaException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Locale;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** Envio identificado pelo cabecalho {@code Idempotency-Key}: a chave e o resumo do pedido. */
record Idempotencia(String chave, String hash) {

  private static final Pattern UUID =
      Pattern.compile("[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}");

  /**
   * @param cabecalho valor recebido; {@code null} quando o cliente nao enviou
   * @param conteudo campos do pedido em ordem fixa; texto livre so no fim
   * @return {@code null} sem cabecalho
   * @throws ChaveIdempotenciaInvalidaException cabecalho que nao e um UUID (400)
   */
  static Idempotencia de(String cabecalho, Object... conteudo) {
    if (cabecalho == null) {
      return null;
    }
    if (!UUID.matcher(cabecalho).matches()) {
      throw new ChaveIdempotenciaInvalidaException();
    }
    return new Idempotencia(cabecalho.toLowerCase(Locale.ROOT), resumo(conteudo));
  }

  /**
   * @throws ChaveIdempotenciaReutilizadaException a chave ja gravada e de outro conteudo (422)
   */
  void conferir(String hashGravado) {
    if (!hash.equals(hashGravado)) {
      throw new ChaveIdempotenciaReutilizadaException();
    }
  }

  private static String resumo(Object[] conteudo) {
    String texto =
        Stream.of(conteudo)
            .map(campo -> campo == null ? "" : campo.toString())
            .collect(Collectors.joining("\n"));
    try {
      return HexFormat.of()
          .formatHex(
              MessageDigest.getInstance("SHA-256")
                  .digest(texto.getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException impossivel) {
      throw new IllegalStateException(impossivel);
    }
  }
}
