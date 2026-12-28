import { lerDecimal } from '@/formatters/decimal-input';
import { diaDigitadoParaIso, hojeNaOficina } from '@/formatters/order-date';
import type { TipoLancamento } from '@/services/financeiro-types';

export type LancamentoValores = {
  /** Vazio até a pessoa escolher. */
  readonly tipo: TipoLancamento | '';
  readonly valor: string;
  readonly descricao: string;
  /** `dd/mm/aaaa`, como digitado. */
  readonly data: string;
};

export type ErrosDoLancamento = Partial<Record<keyof LancamentoValores, string>>;

/** Limites do DTO da API: 8 dígitos inteiros e 255 caracteres. */
export const VALOR_MAXIMO = 99999999.99;
export const DESCRICAO_MAXIMA = 255;

function erroDaDescricao(descricao: string): string | null {
  const aparada = descricao.trim();
  if (aparada === '') {
    return 'fin.manual.erroDescricao';
  }
  return aparada.length > DESCRICAO_MAXIMA ? 'fin.manual.erroDescricaoLonga' : null;
}

function erroDaData(data: string, hoje: string): string | null {
  const dia = diaDigitadoParaIso(data);
  // A API recusa o ano zero.
  if (dia === null || dia.startsWith('0000')) {
    return 'fin.manual.erroData';
  }
  return dia > hoje ? 'fin.manual.erroDataFutura' : null;
}

/** Chave i18n por campo inválido. */
export function validarLancamento(
  { tipo, valor, descricao, data }: LancamentoValores,
  hoje: string = hojeNaOficina(),
): ErrosDoLancamento {
  const numero = lerDecimal(valor);
  const descricaoInvalida = erroDaDescricao(descricao);
  const dataInvalida = erroDaData(data, hoje);
  return {
    ...(tipo === '' ? { tipo: 'fin.manual.erroTipo' } : {}),
    ...(numero === null || numero <= 0 || numero > VALOR_MAXIMO
      ? { valor: 'fin.manual.erroValor' }
      : {}),
    ...(descricaoInvalida === null ? {} : { descricao: descricaoInvalida }),
    ...(dataInvalida === null ? {} : { data: dataInvalida }),
  };
}
