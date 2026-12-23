import { isListaDe, isRecord } from './type-guards';

/** Envelope de página da API (ADR-017). */
export interface Pagina<T> {
  readonly itens: readonly T[];
  readonly pagina: number;
  readonly tamanho: number;
  readonly totalItens: number;
  readonly totalPaginas: number;
}

export function isContagem(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= 0;
}

export function isPaginaDe<T>(
  valor: unknown,
  guarda: (item: unknown) => item is T,
): valor is Pagina<T> {
  return (
    isRecord(valor) &&
    isListaDe(valor.itens, guarda) &&
    isContagem(valor.pagina) &&
    isContagem(valor.tamanho) &&
    isContagem(valor.totalItens) &&
    isContagem(valor.totalPaginas)
  );
}
