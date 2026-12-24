import { useCallback, useRef, useState } from 'react';

import { listarOrdens } from '@/services/orders-service';
import { type OrdemResumo, STATUS_OS, type StatusOs } from '@/services/orders-types';

import { type PaginatedList, usePaginatedList } from './use-paginated-list';

/** Telas não importam serviços: os tipos e os status da lista saem daqui. */
export { type OrdemResumo, STATUS_OS, type StatusOs };

export interface OrderList extends PaginatedList<OrdemResumo> {
  /** `undefined` é "Todas". */
  readonly status: StatusOs | undefined;
  readonly filtrar: (status: StatusOs | undefined) => void;
  /** Os chips só aparecem quando há o que filtrar (frames O2 a O4 não os têm). */
  readonly mostrarFiltros: boolean;
}

/** Lista de OS: filtro de status, busca com espera e paginação. Trocar o filtro recarrega. */
export function useOrderList(): OrderList {
  const [status, setStatus] = useState<StatusOs | undefined>(undefined);
  const listar = useCallback(
    (busca: { readonly q: string; readonly page: number }, token: string, signal: AbortSignal) =>
      listarOrdens({ ...busca, status }, token, signal),
    [status],
  );
  const lista = usePaginatedList<OrdemResumo>(listar);

  const haOrdens = useRef(false);
  const { tipo } = lista.estado;
  if (tipo === 'sucesso' || tipo === 'semResultado') {
    haOrdens.current = true;
  } else if (tipo === 'vazio' && status === undefined) {
    haOrdens.current = false;
  }

  return {
    ...lista,
    status,
    filtrar: setStatus,
    mostrarFiltros: status !== undefined || haOrdens.current,
  };
}
