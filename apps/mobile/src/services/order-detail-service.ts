import { chamarApi } from './api-request';
import { isOrdemDetalhe, type OrdemDetalhe } from './order-detail-types';

/** `GET /ordens-servico/{id}`. */
export function obterOrdem(id: number, token: string, signal: AbortSignal): Promise<OrdemDetalhe> {
  return chamarApi({
    caminho: `/ordens-servico/${encodeURIComponent(id)}`,
    token,
    signal,
    guarda: isOrdemDetalhe,
  });
}
