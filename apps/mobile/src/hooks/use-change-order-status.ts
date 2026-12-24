import { useCallback, useRef, useState } from 'react';

import {
  RecursoNaoEncontradoError,
  RegraDeNegocioError,
  RequisicaoCanceladaError,
  ErroDeValidacaoError,
} from '@/services/api-errors';
import { obterOrdem } from '@/services/order-detail-service';
import { alterarStatus } from '@/services/order-status-service';
import type { ErroDaTroca } from '@/services/order-status-types';
import type { StatusOs } from '@/services/orders-types';

import { useAuthenticatedRequest } from './use-authenticated-request';

export type ResultadoDaTroca =
  | { readonly tipo: 'sucesso' }
  | { readonly tipo: 'naoEncontrada' }
  /** Já há uma gravação em andamento, ou a chamada foi cancelada: nada a mostrar. */
  | { readonly tipo: 'ignorada' }
  | Exclude<ErroDaTroca, { readonly tipo: 'escolhaObrigatoria' }>;

export interface ChangeOrderStatus {
  readonly salvando: boolean;
  readonly alterar: (status: StatusOs) => Promise<ResultadoDaTroca>;
}

/**
 * Grava a troca de status, uma de cada vez. Como o `PATCH` repetido é recusado,
 * diante de qualquer erro a OS é relida: se o status já é o pedido, deu certo
 * (resposta perdida no caminho). Depois do sucesso a trava não é liberada,
 * porque a tela sai de cena.
 */
export function useChangeOrderStatus(id: number | null): ChangeOrderStatus {
  const { executar } = useAuthenticatedRequest();
  const [salvando, setSalvando] = useState(false);
  const gravando = useRef(false);

  const gravar = useCallback(
    async (ordemId: number, status: StatusOs): Promise<ResultadoDaTroca> => {
      const resposta = await executar(
        (token, signal) => alterarStatus(ordemId, status, token, signal),
        'status',
      );
      if (resposta.ok) {
        return { tipo: 'sucesso' };
      }
      const { erro } = resposta;
      if (erro instanceof RequisicaoCanceladaError) {
        return { tipo: 'ignorada' };
      }
      if (erro instanceof RecursoNaoEncontradoError) {
        return { tipo: 'naoEncontrada' };
      }

      const releitura = await executar(
        (token, signal) => obterOrdem(ordemId, token, signal),
        'releitura',
      );
      if (releitura.ok && releitura.valor.status === status) {
        return { tipo: 'sucesso' };
      }
      if (erro instanceof RegraDeNegocioError) {
        return { tipo: 'recusada', codigo: erro.codigo, mensagem: erro.mensagemDaApi };
      }
      // 409 sem erro por campo: outra gravação passou na frente.
      if (erro instanceof ErroDeValidacaoError && erro.status === 409) {
        return { tipo: 'conflito' };
      }
      return { tipo: 'falha' };
    },
    [executar],
  );

  const alterar = useCallback(
    async (status: StatusOs): Promise<ResultadoDaTroca> => {
      if (id === null || gravando.current) {
        return { tipo: 'ignorada' };
      }
      gravando.current = true;
      setSalvando(true);
      const resultado = await gravar(id, status);
      if (resultado.tipo !== 'sucesso') {
        gravando.current = false;
        setSalvando(false);
      }
      return resultado;
    },
    [id, gravar],
  );

  return { salvando, alterar };
}
