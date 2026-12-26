import { chamarApi, comParametros } from './api-request';
import type { Pagina } from './pagination';
import {
  isPagamento,
  isPaginaDeParcelas,
  type Pagamento,
  type PagamentoEntrada,
  type Parcela,
  type StatusParcela,
} from './parcelas-types';

export const PARCELAS_POR_PAGINA = 20;

export type BuscaDeParcelas = {
  /** Sem status a API devolve só as parcelas em aberto. */
  readonly status?: StatusParcela;
  readonly page: number;
};

export function listarParcelas(
  { status, page }: BuscaDeParcelas,
  token: string,
  signal: AbortSignal,
): Promise<Pagina<Parcela>> {
  return chamarApi({
    caminho: comParametros('/parcelas', { status, page, size: PARCELAS_POR_PAGINA }),
    token,
    signal,
    guarda: isPaginaDeParcelas,
  });
}

export function registrarPagamento(
  parcelaId: number,
  entrada: PagamentoEntrada,
  token: string,
  signal: AbortSignal,
): Promise<Pagamento> {
  return chamarApi({
    caminho: `/parcelas/${parcelaId}/pagamentos`,
    token,
    signal,
    guarda: isPagamento,
    metodo: 'POST',
    corpo: entrada,
  });
}
