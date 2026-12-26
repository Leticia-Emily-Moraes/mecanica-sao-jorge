import { obterLancamento } from '@/services/financeiro-service';
import type { LancamentoDetalhe } from '@/services/financeiro-types';

import { type Resource, useResource } from './use-resource';

export type { LancamentoDetalhe };

/** Um lançamento com a origem; `null` (id inválido na rota) não chama a API. */
export function useEntry(id: number | null): Resource<LancamentoDetalhe> {
  return useResource(id, obterLancamento);
}
