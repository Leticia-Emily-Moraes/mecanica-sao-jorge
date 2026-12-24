import { chamarApi } from './api-request';
import { isOrdemDetalhe, type OrdemDetalhe } from './order-detail-types';

/** `PATCH /ordens-servico/{id}/desconto`: os totais são os da resposta. */
export function aplicarDesconto(
  ordemId: number,
  desconto: number,
  token: string,
  signal: AbortSignal,
): Promise<OrdemDetalhe> {
  return chamarApi({
    caminho: `/ordens-servico/${encodeURIComponent(ordemId)}/desconto`,
    metodo: 'PATCH',
    corpo: { desconto },
    token,
    signal,
    guarda: isOrdemDetalhe,
  });
}
