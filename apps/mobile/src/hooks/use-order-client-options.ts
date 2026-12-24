import { useRef } from 'react';

import { buscarClientesParaOs } from '@/services/order-options-service';
import type { ClienteDaOs } from '@/services/orders-types';

import { type PaginatedList, usePaginatedList } from './use-paginated-list';

export interface OrderClientOptions extends PaginatedList<ClienteDaOs> {
  /** Primeira carga da tela (frames N8 e N9); depois de `pronto` não volta atrás. */
  readonly cargaInicial: 'carregando' | 'erroConexao' | 'pronto';
}

/** Clientes do seletor, com busca e paginação. */
export function useOrderClientOptions(): OrderClientOptions {
  const lista = usePaginatedList<ClienteDaOs>(buscarClientesParaOs);
  const pronto = useRef(false);
  const { tipo } = lista.estado;
  if (tipo !== 'carregando' && tipo !== 'erroConexao') {
    pronto.current = true;
  }
  const cargaInicial =
    !pronto.current && (tipo === 'carregando' || tipo === 'erroConexao') ? tipo : 'pronto';

  return { ...lista, cargaInicial };
}
