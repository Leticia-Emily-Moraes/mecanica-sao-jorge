import { useCallback, useState } from 'react';

import { listarParcelas } from '@/services/parcelas-service';
import { type Parcela, type StatusParcela } from '@/services/parcelas-types';

import { type PaginatedList, usePaginatedList } from './use-paginated-list';

/** Telas não importam serviços: os tipos da lista saem daqui. */
export type { Parcela, StatusParcela };

export interface ParcelList extends PaginatedList<Parcela> {
  /** `undefined` é "Em aberto", a lista sem filtro da API. */
  readonly status: StatusParcela | undefined;
  readonly filtrar: (status: StatusParcela | undefined) => void;
}

/** Parcelas por status, paginadas. Trocar o filtro consulta a API de novo. */
export function useParcelList(): ParcelList {
  const [status, setStatus] = useState<StatusParcela | undefined>(undefined);
  const listar = useCallback(
    ({ page }: { readonly page: number }, token: string, signal: AbortSignal) =>
      listarParcelas({ status, page }, token, signal),
    [status],
  );
  const lista = usePaginatedList<Parcela>(listar);

  return { ...lista, status, filtrar: setStatus };
}
