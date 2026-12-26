import { lerDecimal } from '@/formatters/decimal-input';
import { diaDigitadoParaIso, hojeNaOficina } from '@/formatters/order-date';
import type { FormaDePagamento } from '@/services/parcelas-types';

export type PagamentoValores = {
  readonly valor: string;
  /** Vazio até a pessoa escolher. */
  readonly formaPagamento: FormaDePagamento | '';
  /** `dd/mm/aaaa`, como digitado. */
  readonly data: string;
};

export type ErrosDoPagamento = Partial<Record<keyof PagamentoValores, string>>;

/** Chave i18n por campo inválido. O saldo não entra aqui: quem decide é a API. */
export function validarPagamento(
  { valor, formaPagamento, data }: PagamentoValores,
  hoje: string = hojeNaOficina(),
): ErrosDoPagamento {
  const numero = lerDecimal(valor);
  const dia = diaDigitadoParaIso(data);
  return {
    ...(numero === null || numero <= 0 ? { valor: 'fin.pagamento.erroValor' } : {}),
    ...(formaPagamento === '' ? { formaPagamento: 'fin.pagamento.erroForma' } : {}),
    ...(dia === null ? { data: 'fin.pagamento.erroData' } : {}),
    ...(dia !== null && dia > hoje ? { data: 'fin.pagamento.erroDataFutura' } : {}),
  };
}
