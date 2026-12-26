/** Guardas de tipo pequenas, compartilhadas pelas guardas de resposta da API. */

export function isRecord(valor: unknown): valor is Readonly<Record<string, unknown>> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

export function isId(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor > 0;
}

export function isTextoOuNulo(valor: unknown): valor is string | null {
  return valor === null || typeof valor === 'string';
}

export function isInteiroOuNulo(valor: unknown): valor is number | null {
  return valor === null || (typeof valor === 'number' && Number.isInteger(valor));
}

/** Valor em reais vindo da API: número finito, nunca negativo. */
export function isValor(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isFinite(valor) && valor >= 0;
}

/** Dia sem hora, `AAAA-MM-DD`, que existe no calendário. */
export function isDia(valor: unknown): valor is string {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false;
  }
  const data = new Date(`${valor}T00:00:00Z`);
  // 31/02 vira março no `Date`: se o dia não volta igual, ele não existe.
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(valor);
}

export function isListaDe<T>(
  valor: unknown,
  guarda: (item: unknown) => item is T,
): valor is readonly T[] {
  return Array.isArray(valor) && valor.every(guarda);
}
