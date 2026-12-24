import { chamarApi } from './api-request';
import { isOrdemDetalhe, type OrdemDetalhe } from './order-detail-types';
import { isListaDeStatus } from './order-status-types';
import type { StatusOs } from './orders-types';

function caminhoDaOrdem(id: number): string {
  return `/ordens-servico/${encodeURIComponent(id)}`;
}

/** `GET /ordens-servico/{id}/transicoes`. */
export function listarTransicoes(
  id: number,
  token: string,
  signal: AbortSignal,
): Promise<readonly StatusOs[]> {
  return chamarApi({
    caminho: `${caminhoDaOrdem(id)}/transicoes`,
    token,
    signal,
    guarda: isListaDeStatus,
  });
}

/** `PATCH /ordens-servico/{id}/status`. Repetir uma troca já feita devolve 422. */
export function alterarStatus(
  id: number,
  status: StatusOs,
  token: string,
  signal: AbortSignal,
): Promise<OrdemDetalhe> {
  return chamarApi({
    caminho: `${caminhoDaOrdem(id)}/status`,
    metodo: 'PATCH',
    corpo: { status },
    token,
    signal,
    guarda: isOrdemDetalhe,
  });
}
