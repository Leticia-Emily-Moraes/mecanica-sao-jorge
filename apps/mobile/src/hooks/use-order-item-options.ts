import { buscarPecasParaOs, buscarServicosParaOs } from '@/services/order-items-service';
import type { OpcaoDeItem, TipoDeItem } from '@/services/order-items-types';

import { type PaginatedList, usePaginatedList } from './use-paginated-list';

export type { OpcaoDeItem, TipoDeItem } from '@/services/order-items-types';

export type OrderItemOptions = PaginatedList<OpcaoDeItem>;

/** Catálogo de serviços ou de peças do seletor de "Adicionar", com busca e paginação. */
export function useOrderItemOptions(tipo: TipoDeItem): OrderItemOptions {
  return usePaginatedList<OpcaoDeItem>(
    tipo === 'servico' ? buscarServicosParaOs : buscarPecasParaOs,
  );
}
