import { useCallback } from 'react';

import { listarVagas } from '@/services/garage-service';
import type { Vaga } from '@/services/garage-types';

import { useRefreshOnFocus } from './use-refresh-on-focus';
import { type Resource, useResource } from './use-resource';

/** A garagem é uma só: a chave fixa do `useResource`. */
const GARAGEM = 1;

export interface Garagem extends Resource<ReadonlyArray<Vaga>> {
  /** Põe na tela a vaga que a API acabou de devolver. */
  readonly aplicarVaga: (vaga: Vaga) => void;
}

function carregarVagas(
  _garagem: number,
  token: string,
  signal: AbortSignal,
): Promise<ReadonlyArray<Vaga>> {
  return listarVagas(token, signal);
}

/** Vagas da garagem, só em memória, recarregadas quando a tela volta ao foco. */
export function useGarage(): Garagem {
  const resource = useResource(GARAGEM, carregarVagas);
  const { atualizar, alterarDados } = resource;
  useRefreshOnFocus(atualizar);

  const aplicarVaga = useCallback(
    (vaga: Vaga): void => {
      alterarDados((vagas) => vagas.map((atual) => (atual.id === vaga.id ? vaga : atual)));
    },
    [alterarDados],
  );

  return { ...resource, aplicarVaga };
}
