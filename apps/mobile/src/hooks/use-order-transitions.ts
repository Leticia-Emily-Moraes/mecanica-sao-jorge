import { listarTransicoes } from '@/services/order-status-service';
import type { StatusOs } from '@/services/orders-types';

import { useRefreshOnFocus } from './use-refresh-on-focus';
import { type Resource, useResource } from './use-resource';

/** Próximos status válidos de uma OS, sempre os que a API informa. */
export function useOrderTransitions(id: number | null): Resource<readonly StatusOs[]> {
  const recurso = useResource<readonly StatusOs[]>(id, listarTransicoes);
  useRefreshOnFocus(recurso.atualizar);
  return recurso;
}
