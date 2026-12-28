import { useCallback, useState } from 'react';

import { listarParcelasEmAberto, obterResumoDasParcelas } from '@/services/parcelas-service';
import type { ParcelaEmAberto, ResumoDasParcelas } from '@/services/parcelas-types';

import { type EstadoDeLista, type ListarPagina, usePaginatedList } from './use-paginated-list';
import { useRefreshOnFocus } from './use-refresh-on-focus';
import { type EstadoCarga, useResource } from './use-resource';

/** O resumo é um só: a chave existe apenas para o `useResource` carregar. */
const CHAVE_DO_RESUMO = 1;

const listar: ListarPagina<ParcelaEmAberto> = ({ page }, token, signal) =>
  listarParcelasEmAberto(page, token, signal);

const carregarResumo = (
  _chave: number,
  token: string,
  signal: AbortSignal,
): Promise<ResumoDasParcelas> => obterResumoDasParcelas(token, signal);

export interface PendingPayments {
  readonly lista: EstadoDeLista<ParcelaEmAberto>;
  readonly resumo: EstadoCarga<ResumoDasParcelas>;
  /** Ainda não houve resposta das duas chamadas: a seção inteira mostra carregando. */
  readonly primeiraCarga: boolean;
  readonly atualizando: boolean;
  readonly falhaAoAtualizar: boolean;
  readonly carregarMais: () => void;
  readonly atualizar: () => void;
  /** Refaz só o que falhou. */
  readonly tentarLista: () => void;
  readonly tentarResumo: () => void;
}

/**
 * Parcelas em aberto e o resumo delas, com estados independentes. Os totais e
 * o status vêm da API; nada é somado nem calculado aqui, e nada vai para disco.
 */
export function usePendingPayments(): PendingPayments {
  const parcelas = usePaginatedList(listar);
  const totais = useResource(CHAVE_DO_RESUMO, carregarResumo);
  useRefreshOnFocus(totais.atualizar);

  const lista = parcelas.estado;
  const resumo = totais.estado;

  const [respondidas, setRespondidas] = useState(false);
  if (!respondidas && lista.tipo !== 'carregando' && resumo.tipo !== 'carregando') {
    setRespondidas(true);
  }

  const { atualizar: atualizarLista } = parcelas;
  const { atualizar: atualizarResumo } = totais;
  const atualizar = useCallback((): void => {
    atualizarLista();
    atualizarResumo();
  }, [atualizarLista, atualizarResumo]);

  return {
    lista,
    resumo,
    primeiraCarga: !respondidas,
    atualizando:
      (lista.tipo === 'sucesso' && lista.atualizando) ||
      (resumo.tipo === 'sucesso' && resumo.atualizando),
    falhaAoAtualizar:
      totais.falhaAoAtualizar ||
      ((lista.tipo === 'sucesso' || lista.tipo === 'vazio') && lista.falhaAoAtualizar === true),
    carregarMais: parcelas.carregarMais,
    atualizar,
    tentarLista: parcelas.tentarNovamente,
    tentarResumo: totais.tentarNovamente,
  };
}
