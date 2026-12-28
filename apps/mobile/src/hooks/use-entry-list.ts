import { useCallback, useState } from 'react';

import { listarLancamentos } from '@/services/financeiro-service';
import type { Lancamento, TipoLancamento } from '@/services/financeiro-types';
import {
  type ErrosDePeriodo,
  type Periodo,
  type PeriodoDigitado,
  validarPeriodo,
} from '@/validators/period-filter';

import { type ListarPagina, type PaginatedList, usePaginatedList } from './use-paginated-list';

export type { ErrosDePeriodo, Lancamento, Periodo, PeriodoDigitado, TipoLancamento };

export interface EntryList extends PaginatedList<Lancamento> {
  /** O que está digitado nos campos. */
  readonly campos: PeriodoDigitado;
  readonly errosDoPeriodo: ErrosDePeriodo;
  /** Período da última consulta. */
  readonly periodo: Periodo;
  /** `undefined` é "Todos". */
  readonly tipo: TipoLancamento | undefined;
  readonly filtrarTipo: (tipo: TipoLancamento | undefined) => void;
  readonly alterarCampo: (campo: keyof PeriodoDigitado, texto: string) => void;
  /** Consulta o período digitado; inválido não chama a API e mantém a lista. */
  readonly aplicar: () => boolean;
}

/** Lançamentos por tipo e período, filtrados e ordenados pela API. */
export function useEntryList(): EntryList {
  const [campos, setCampos] = useState<PeriodoDigitado>({ de: '', ate: '' });
  const [errosDoPeriodo, setErros] = useState<ErrosDePeriodo>({});
  const [periodo, setPeriodo] = useState<Periodo>({});

  const [tipo, filtrarTipo] = useState<TipoLancamento | undefined>(undefined);

  const listar = useCallback<ListarPagina<Lancamento>>(
    ({ page }, token, signal) => listarLancamentos({ ...periodo, tipo, page }, token, signal),
    [periodo, tipo],
  );
  const lista = usePaginatedList(listar);

  const alterarCampo = useCallback<EntryList['alterarCampo']>((campo, texto) => {
    setCampos((atuais) => ({ ...atuais, [campo]: texto }));
    setErros({});
  }, []);

  const aplicar = useCallback((): boolean => {
    const resultado = validarPeriodo(campos);
    if (!resultado.ok) {
      setErros(resultado.erros);
      return false;
    }
    setErros({});
    setPeriodo(resultado.periodo);
    return true;
  }, [campos]);

  return { ...lista, campos, errosDoPeriodo, periodo, tipo, filtrarTipo, alterarCampo, aplicar };
}
