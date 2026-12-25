import { fetchAutenticado, SessaoExpiradaError } from './http-client';

export const SESSION_CHECK_TIMEOUT_MS = 5000;

/** A API não tem rota de conferência de sessão: esta leitura não traz dado pessoal. */
const SESSION_CHECK_PATH = '/servicos?size=1';

/**
 * `true` só quando a API responde 401. Sem rede, tempo esgotado ou outro status
 * não dizem nada sobre o token: a sessão segue e a tela mostra o próprio erro.
 */
export async function isTokenRejected(token: string): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SESSION_CHECK_TIMEOUT_MS);
  try {
    await fetchAutenticado(SESSION_CHECK_PATH, token, { signal: controller.signal });
    return false;
  } catch (error) {
    return error instanceof SessaoExpiradaError;
  } finally {
    clearTimeout(timeout);
  }
}
