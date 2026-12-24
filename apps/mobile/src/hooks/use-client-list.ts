import { listarClientes } from '@/services/clients-service';
import type { ClienteResumo } from '@/services/clients-types';

import { type EstadoDeLista, type PaginatedList, usePaginatedList } from './use-paginated-list';

/** Estado da lista de clientes (ADR-030, D6). */
export type EstadoLista = EstadoDeLista<ClienteResumo>;

export type ClientList = PaginatedList<ClienteResumo>;

/** Lista de clientes com busca e paginação. */
export function useClientList(): ClientList {
  return usePaginatedList(listarClientes);
}
