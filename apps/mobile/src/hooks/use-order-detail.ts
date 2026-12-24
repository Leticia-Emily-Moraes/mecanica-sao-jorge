import { obterOrdem } from '@/services/order-detail-service';
import type { OrdemDetalhe } from '@/services/order-detail-types';

import { useRefreshOnFocus } from './use-refresh-on-focus';
import { type Resource, useResource } from './use-resource';

export type { ItemDePeca, ItemDeServico, OrdemDetalhe } from '@/services/order-detail-types';
export type { StatusOs } from '@/services/orders-types';

/**
 * Detalhe de uma OS. `id` nulo (parâmetro de rota inválido) é "não encontrada"
 * sem chamada à API. Relê ao voltar ao foco: o status, os itens e os totais são
 * sempre os do servidor.
 */
export function useOrderDetail(id: number | null): Resource<OrdemDetalhe> {
  const recurso = useResource<OrdemDetalhe>(id, obterOrdem);
  useRefreshOnFocus(recurso.atualizar);
  return recurso;
}
