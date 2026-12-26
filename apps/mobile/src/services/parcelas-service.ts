import { chamarApi, comParametros } from './api-request';
import type { Pagina } from './pagination';
import {
  isPaginaDeParcelas,
  isResumoDasParcelas,
  type Parcela,
  type ResumoDasParcelas,
} from './parcelas-types';

export const PARCELAS_POR_PAGINA = 20;

/** `GET /parcelas` sem status: só as em aberto, do vencimento mais antigo ao mais novo. */
export function listarParcelasEmAberto(
  page: number,
  token: string,
  signal: AbortSignal,
): Promise<Pagina<Parcela>> {
  return chamarApi({
    caminho: comParametros('/parcelas', { page, size: PARCELAS_POR_PAGINA }),
    token,
    signal,
    guarda: isPaginaDeParcelas,
  });
}

/** `GET /parcelas/resumo`: os totais vêm prontos da API. */
export function obterResumoDasParcelas(
  token: string,
  signal: AbortSignal,
): Promise<ResumoDasParcelas> {
  return chamarApi({ caminho: '/parcelas/resumo', token, signal, guarda: isResumoDasParcelas });
}
