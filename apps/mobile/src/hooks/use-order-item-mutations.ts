import { useCallback, useRef, useState } from 'react';

import {
  ErroDeValidacaoError,
  type ErroDeApi,
  RecursoNaoEncontradoError,
  RegraDeNegocioError,
  RequisicaoCanceladaError,
} from '@/services/api-errors';
import { obterOrdem } from '@/services/order-detail-service';
import type { OrdemDetalhe } from '@/services/order-detail-types';
import { adicionarItem, removerItem } from '@/services/order-items-service';
import type { ErroDoItem, ItemNaOs, NovoItem } from '@/services/order-items-types';

import { useAuthenticatedRequest } from './use-authenticated-request';

export type { ErroDoItem, ItemNaOs, NovoItem } from '@/services/order-items-types';

export type ResultadoDoItem =
  | { readonly tipo: 'sucesso' }
  /** Já há uma gravação em andamento, ou a chamada foi cancelada: nada a mostrar. */
  | { readonly tipo: 'ignorado' }
  | ErroDoItem;

export interface OrderItemMutations {
  readonly ocupado: 'adicionando' | 'removendo' | null;
  /** `antes` é a OS que a pessoa via ao confirmar. */
  readonly adicionar: (item: NovoItem, antes: OrdemDetalhe) => Promise<ResultadoDoItem>;
  readonly remover: (item: ItemNaOs) => Promise<ResultadoDoItem>;
  /** Esquece a inclusão sem confirmação (o formulário foi fechado). */
  readonly descartarTentativa: () => void;
}

/** Soma das quantidades daquele item do catálogo: vale com ou sem junção de linhas. */
function quantidadeNaOs(ordem: OrdemDetalhe, item: NovoItem): number {
  const linhas =
    item.tipo === 'servico'
      ? ordem.itensServico.filter((linha) => linha.servicoId === item.catalogoId)
      : ordem.itensPecas.filter((linha) => linha.pecaId === item.catalogoId);
  return linhas.reduce((soma, linha) => soma + linha.quantidade, 0);
}

function temItem(ordem: OrdemDetalhe, item: ItemNaOs): boolean {
  const linhas = item.tipo === 'servico' ? ordem.itensServico : ordem.itensPecas;
  return linhas.some((linha) => linha.id === item.id);
}

/** Resposta definitiva da API (ela não gravou); `null` quando o resultado é incerto. */
function recusaDe(erro: ErroDeApi): ErroDoItem | null {
  if (erro instanceof RegraDeNegocioError) {
    return { tipo: 'recusado', codigo: erro.codigo, mensagem: erro.mensagemDaApi };
  }
  if (erro instanceof RecursoNaoEncontradoError) {
    return { tipo: 'recusado', codigo: erro.codigo, mensagem: erro.mensagemDaApi };
  }
  if (erro instanceof ErroDeValidacaoError) {
    if (erro.status === 400) {
      // Só o campo `quantidade` tem onde aparecer; os demais são falha da operação.
      return erro.campos.some(({ campo }) => campo === 'quantidade')
        ? { tipo: 'quantidadeInvalida' }
        : { tipo: 'falha' };
    }
    return erro.codigo === 'OS_STATUS_NAO_EDITAVEL'
      ? { tipo: 'recusado', codigo: erro.codigo, mensagem: erro.conflito }
      : { tipo: 'conflito' };
  }
  return null;
}

/**
 * Inclui e remove itens, uma gravação por vez. O `POST` não é idempotente: sem
 * resposta, a OS é relida antes de qualquer conclusão, e a nova tentativa só
 * reenvia depois de confirmar que o item não entrou.
 */
export function useOrderItemMutations(ordemId: number): OrderItemMutations {
  const { executar } = useAuthenticatedRequest();
  const [ocupado, setOcupado] = useState<OrderItemMutations['ocupado']>(null);
  const gravando = useRef(false);
  /** Inclusão de resultado desconhecido: chave do item e a quantidade anterior. */
  const pendente = useRef<{ readonly chave: string; readonly antes: number } | null>(null);

  const reler = useCallback(async (): Promise<OrdemDetalhe | null> => {
    const resposta = await executar(
      (token, signal) => obterOrdem(ordemId, token, signal),
      'releitura',
    );
    return resposta.ok ? resposta.valor : null;
  }, [executar, ordemId]);

  const incluir = useCallback(
    async (item: NovoItem, antes: OrdemDetalhe): Promise<ResultadoDoItem> => {
      const chave = `${item.tipo}:${item.catalogoId}:${item.quantidade}`;
      const anterior = pendente.current?.chave === chave ? pendente.current.antes : null;
      const base = anterior ?? quantidadeNaOs(antes, item);
      const entrou = (ordem: OrdemDetalhe): boolean =>
        quantidadeNaOs(ordem, item) >= base + item.quantidade;

      if (anterior !== null) {
        const atual = await reler();
        if (atual === null) {
          return { tipo: 'semConfirmacao' };
        }
        if (entrou(atual)) {
          return { tipo: 'sucesso' };
        }
      }

      const resposta = await executar(
        (token, signal) => adicionarItem(ordemId, item, token, signal),
        'item',
      );
      if (resposta.ok) {
        return { tipo: 'sucesso' };
      }
      if (resposta.erro instanceof RequisicaoCanceladaError) {
        return { tipo: 'ignorado' };
      }
      const recusa = recusaDe(resposta.erro);
      if (recusa !== null) {
        return recusa;
      }
      const depois = await reler();
      if (depois === null) {
        pendente.current = { chave, antes: base };
        return { tipo: 'semConfirmacao' };
      }
      return entrou(depois) ? { tipo: 'sucesso' } : { tipo: 'falha' };
    },
    [executar, ordemId, reler],
  );

  const excluir = useCallback(
    async (item: ItemNaOs): Promise<ResultadoDoItem> => {
      const resposta = await executar(
        (token, signal) => removerItem(ordemId, item, token, signal),
        'item',
      );
      if (resposta.ok) {
        return { tipo: 'sucesso' };
      }
      if (resposta.erro instanceof RequisicaoCanceladaError) {
        return { tipo: 'ignorado' };
      }
      const recusa = recusaDe(resposta.erro);
      // Já não está na OS: o que se pediu está feito.
      if (recusa?.tipo === 'recusado' && recusa.codigo === 'OS_ITEM_NAO_ENCONTRADO') {
        return { tipo: 'sucesso' };
      }
      if (recusa !== null) {
        return recusa;
      }
      const depois = await reler();
      if (depois === null) {
        return { tipo: 'semConfirmacao' };
      }
      return temItem(depois, item) ? { tipo: 'falha' } : { tipo: 'sucesso' };
    },
    [executar, ordemId, reler],
  );

  const comTrava = useCallback(
    async (
      fase: 'adicionando' | 'removendo',
      gravar: () => Promise<ResultadoDoItem>,
    ): Promise<ResultadoDoItem> => {
      if (gravando.current) {
        return { tipo: 'ignorado' };
      }
      gravando.current = true;
      setOcupado(fase);
      const resultado = await gravar();
      if (resultado.tipo === 'sucesso') {
        pendente.current = null;
      }
      gravando.current = false;
      setOcupado(null);
      return resultado;
    },
    [],
  );

  const adicionar = useCallback(
    (item: NovoItem, antes: OrdemDetalhe) => comTrava('adicionando', () => incluir(item, antes)),
    [comTrava, incluir],
  );
  const remover = useCallback(
    (item: ItemNaOs) => comTrava('removendo', () => excluir(item)),
    [comTrava, excluir],
  );
  const descartarTentativa = useCallback((): void => {
    pendente.current = null;
  }, []);

  return { ocupado, adicionar, remover, descartarTentativa };
}
