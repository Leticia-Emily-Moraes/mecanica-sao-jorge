import { diaDigitadoParaIso } from '@/formatters/order-date';

export type PeriodoDigitado = {
  readonly de: string;
  readonly ate: string;
};

export type Periodo = {
  readonly dataInicio?: string;
  readonly dataFim?: string;
};

export type ErrosDePeriodo = {
  readonly de?: 'fin.lancamentos.erroData';
  readonly ate?: 'fin.lancamentos.erroData' | 'fin.lancamentos.erroPeriodo';
};

export type PeriodoValidado =
  | { readonly ok: true; readonly periodo: Periodo }
  | { readonly ok: false; readonly erros: ErrosDePeriodo };

/** `undefined` é campo vazio; `null` é data que não existe (a API recusa o ano zero). */
function lerData(texto: string): string | null | undefined {
  if (texto === '') {
    return undefined;
  }
  const iso = diaDigitadoParaIso(texto);
  return iso === null || iso.startsWith('0000') ? null : iso;
}

/** Cada ponta é opcional. Datas `AAAA-MM-DD` se comparam como texto. */
export function validarPeriodo({ de, ate }: PeriodoDigitado): PeriodoValidado {
  const dataInicio = lerData(de);
  const dataFim = lerData(ate);
  if (dataInicio === null || dataFim === null) {
    return {
      ok: false,
      erros: {
        ...(dataInicio === null ? { de: 'fin.lancamentos.erroData' } : {}),
        ...(dataFim === null ? { ate: 'fin.lancamentos.erroData' } : {}),
      },
    };
  }
  if (dataInicio !== undefined && dataFim !== undefined && dataFim < dataInicio) {
    return { ok: false, erros: { ate: 'fin.lancamentos.erroPeriodo' } };
  }
  return { ok: true, periodo: { dataInicio, dataFim } };
}
