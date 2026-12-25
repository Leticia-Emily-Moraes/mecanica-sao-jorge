/**
 * Lê só o `exp` do JWT para não abrir o app com sessão já vencida, mesmo sem
 * rede. Não valida assinatura nem decide permissão: isso é da API (401). Token
 * sem `exp` legível não é tratado como vencido.
 */
export function isTokenExpired(token: string, nowMs: number): boolean {
  const exp = readExp(token);

  return exp !== null && exp * 1000 <= nowMs;
}

function readExp(token: string): number | null {
  const payload = token.split('.')[1];

  if (!payload) {
    return null;
  }

  try {
    const claims: unknown = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));

    return typeof claims === 'object' &&
      claims !== null &&
      'exp' in claims &&
      typeof claims.exp === 'number'
      ? claims.exp
      : null;
  } catch {
    return null;
  }
}
