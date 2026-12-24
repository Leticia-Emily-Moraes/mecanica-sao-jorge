import { chamarApi, comParametros } from './api-request';
import {
  type FiltroDeOrdens,
  isOrdemCriada,
  isPaginaDeOrdens,
  type NovaOrdemCorpo,
  type OrdemCriada,
  type OrdemResumo,
} from './orders-types';
import type { Pagina } from './pagination';

/** Tamanho de página pedido à API (o padrão dela). */
export const TAMANHO_PAGINA_ORDENS = 20;

/** `GET /ordens-servico`: uma página, com filtro de status e busca por cliente ou placa. */
export function listarOrdens(
  filtro: FiltroDeOrdens,
  token: string,
  signal: AbortSignal,
): Promise<Pagina<OrdemResumo>> {
  const termo = filtro.q?.trim();
  return chamarApi({
    caminho: comParametros('/ordens-servico', {
      status: filtro.status,
      q: termo === undefined || termo === '' ? undefined : termo,
      page: filtro.page,
      size: TAMANHO_PAGINA_ORDENS,
    }),
    token,
    signal,
    guarda: isPaginaDeOrdens,
  });
}

/** `POST /ordens-servico`: a OS nasce ABERTA. A API não tem chave de idempotência. */
export function criarOrdem(
  corpo: NovaOrdemCorpo,
  token: string,
  signal: AbortSignal,
): Promise<OrdemCriada> {
  return chamarApi({
    caminho: '/ordens-servico',
    metodo: 'POST',
    corpo,
    token,
    signal,
    guarda: isOrdemCriada,
  });
}
