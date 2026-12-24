package br.com.mecanicasaojorge.api.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.dao.DataAccessException;
import org.springframework.transaction.TransactionException;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerExceptionResolver;

/**
 * Entrega ao handler global a falha de banco ocorrida durante a autenticacao (ADR-058, regra 4).
 * Sem isto o erro sairia fora do formato padrao; e nunca pode virar 401, que derruba a sessao no
 * app. O resolvedor e obtido so no erro porque o contexto sem web (teste de migration) nao o tem.
 */
final class FalhaBancoAutenticacaoFilter extends OncePerRequestFilter {

  private final ObjectProvider<HandlerExceptionResolver> exceptionResolver;

  FalhaBancoAutenticacaoFilter(ObjectProvider<HandlerExceptionResolver> exceptionResolver) {
    this.exceptionResolver = exceptionResolver;
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {
    try {
      filterChain.doFilter(request, response);
    } catch (DataAccessException | TransactionException ex) {
      exceptionResolver.getObject().resolveException(request, response, null, ex);
    }
  }
}
