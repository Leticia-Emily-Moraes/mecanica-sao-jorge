import { useCallback, useRef, useState } from 'react';

import { RequisicaoCanceladaError } from '@/services/api-errors';
import {
  classificarRecusa,
  liberarVaga,
  ocuparVaga,
  type RecusaDeVaga,
} from '@/services/garage-service';
import type { Vaga } from '@/services/garage-types';

import { type Chamada, useAuthenticatedRequest } from './use-authenticated-request';

export type Desfecho<T> =
  /** Segundo toque durante o envio, ou chamada cancelada: não há o que mostrar. */
  | { readonly tipo: 'ignorado' }
  | { readonly tipo: 'feito'; readonly valor: T }
  /** A API recusou: a tela recarrega as vagas, reenviar não adianta. */
  | { readonly tipo: 'recusado'; readonly recusa: Exclude<RecusaDeVaga, 'falha'> }
  /** Rede ou servidor: `falhou` fica ligado e o mesmo envio pode ser repetido. */
  | { readonly tipo: 'falhou' };

export interface MudancaDeVaga<A extends ReadonlyArray<number>, T> {
  readonly enviar: (...argumentos: A) => Promise<Desfecho<T>>;
  readonly enviando: boolean;
  readonly falhou: boolean;
  readonly limparFalha: () => void;
}

function useSlotChange<A extends ReadonlyArray<number>, T>(
  chamar: (...argumentos: A) => Chamada<T>,
): MudancaDeVaga<A, T> {
  const { executar } = useAuthenticatedRequest();
  // A trava é um ref: dois toques no mesmo quadro veriam o mesmo `enviando`.
  const emEnvio = useRef(false);
  const [enviando, setEnviando] = useState(false);
  const [falhou, setFalhou] = useState(false);

  const enviar = useCallback(
    async (...argumentos: A): Promise<Desfecho<T>> => {
      if (emEnvio.current) {
        return { tipo: 'ignorado' };
      }
      emEnvio.current = true;
      setEnviando(true);
      setFalhou(false);
      const resultado = await executar(chamar(...argumentos), 'vaga');
      emEnvio.current = false;
      setEnviando(false);

      if (resultado.ok) {
        return { tipo: 'feito', valor: resultado.valor };
      }
      if (resultado.erro instanceof RequisicaoCanceladaError) {
        return { tipo: 'ignorado' };
      }
      const recusa = classificarRecusa(resultado.erro);
      if (recusa === 'falha') {
        setFalhou(true);
        return { tipo: 'falhou' };
      }
      return { tipo: 'recusado', recusa };
    },
    [chamar, executar],
  );

  const limparFalha = useCallback((): void => setFalhou(false), []);

  return { enviar, enviando, falhou, limparFalha };
}

function chamarOcupacao(vagaId: number, veiculoId: number): Chamada<Vaga> {
  return (token, signal) => ocuparVaga(vagaId, veiculoId, token, signal);
}

function chamarLiberacao(vagaId: number): Chamada<undefined> {
  return (token, signal) => liberarVaga(vagaId, token, signal);
}

export function useOccupySlot(): MudancaDeVaga<[vagaId: number, veiculoId: number], Vaga> {
  return useSlotChange(chamarOcupacao);
}

export function useReleaseSlot(): MudancaDeVaga<[vagaId: number], undefined> {
  return useSlotChange(chamarLiberacao);
}
