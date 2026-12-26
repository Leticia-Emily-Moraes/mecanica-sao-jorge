import type { RefObject } from 'react';
import { useState } from 'react';
import type { View } from 'react-native';

import type { RecusaDeVaga } from '@/services/garage-service';
import type { Vaga } from '@/services/garage-types';

import { useAutoDismiss } from './use-auto-dismiss';
import { type Garagem, useGarage } from './use-garage';
import { useRestoreFocusOnClose } from './use-restore-focus-on-close';

export interface FluxoDeVaga {
  readonly tipo: 'ocupar' | 'liberar';
  readonly vaga: Vaga;
}

interface Contagem {
  readonly ocupadas: number;
  readonly total: number;
}

/** O que aconteceu com a vaga; o texto fica com quem desenha o aviso. */
export type ResultadoDeVaga =
  | (Contagem & {
      readonly tipo: 'ocupada';
      readonly numero: number;
      readonly veiculo: { readonly modelo: string; readonly placa: string };
    })
  | (Contagem & { readonly tipo: 'liberada'; readonly numero: number })
  | {
      readonly tipo: 'recusada';
      readonly numero: number | null;
      readonly recusa: Exclude<RecusaDeVaga, 'falha'>;
    };

export interface TelaDaGaragem {
  readonly garagem: Garagem;
  readonly vagas: ReadonlyArray<Vaga>;
  readonly fluxo: FluxoDeVaga | null;
  readonly aviso: ResultadoDeVaga | null;
  /** Vaga que abriu o último fluxo: é para ela que o foco volta. */
  readonly origemId: number | null;
  readonly triggerRef: RefObject<View | null>;
  readonly abrir: (vaga: Vaga) => void;
  readonly fechar: () => void;
  readonly concluirOcupacao: (vaga: Vaga) => void;
  readonly concluirLiberacao: (vagaId: number) => void;
  readonly recusar: (recusa: Exclude<RecusaDeVaga, 'falha'>) => void;
}

function contar(vagas: ReadonlyArray<Vaga>): Contagem {
  return { ocupadas: vagas.filter((vaga) => vaga.veiculo !== null).length, total: vagas.length };
}

/** O que o Início precisa saber sobre a garagem: vagas, fluxo aberto e aviso de resultado. */
export function useGarageScreen(): TelaDaGaragem {
  const garagem = useGarage();
  const [fluxo, setFluxo] = useState<FluxoDeVaga | null>(null);
  const [aviso, setAviso] = useState<ResultadoDeVaga | null>(null);
  const [origemId, setOrigemId] = useState<number | null>(null);
  const triggerRef = useRestoreFocusOnClose(fluxo !== null);
  useAutoDismiss(aviso !== null, () => setAviso(null));
  const vagas = garagem.estado.tipo === 'sucesso' ? garagem.estado.dados : [];

  function abrir(vaga: Vaga): void {
    setAviso(null);
    setOrigemId(vaga.id);
    setFluxo({ tipo: vaga.veiculo === null ? 'ocupar' : 'liberar', vaga });
  }

  function fechar(): void {
    setFluxo(null);
  }

  /** Mostra a mudança já confirmada pela API e confere o resto da garagem. */
  function concluir(vaga: Vaga, resultado: (contagem: Contagem) => ResultadoDeVaga): void {
    const proximas = vagas.map((atual) => (atual.id === vaga.id ? vaga : atual));
    garagem.aplicarVaga(vaga);
    garagem.atualizar();
    setFluxo(null);
    setAviso(resultado(contar(proximas)));
  }

  function concluirOcupacao(vaga: Vaga): void {
    const veiculo = vaga.veiculo ?? { modelo: '', placa: '' };
    concluir(vaga, (contagem) => ({
      tipo: 'ocupada',
      numero: vaga.numero,
      veiculo,
      ...contagem,
    }));
  }

  function concluirLiberacao(vagaId: number): void {
    const vaga = vagas.find((atual) => atual.id === vagaId);
    if (vaga === undefined) {
      garagem.atualizar();
      setFluxo(null);
      return;
    }
    concluir({ ...vaga, veiculo: null, ocupadaDesde: null }, (contagem) => ({
      tipo: 'liberada',
      numero: vaga.numero,
      ...contagem,
    }));
  }

  function recusar(recusa: Exclude<RecusaDeVaga, 'falha'>): void {
    garagem.atualizar();
    setFluxo(null);
    setAviso({ tipo: 'recusada', numero: fluxo?.vaga.numero ?? null, recusa });
  }

  return {
    garagem,
    vagas,
    fluxo,
    aviso,
    origemId,
    triggerRef,
    abrir,
    fechar,
    concluirOcupacao,
    concluirLiberacao,
    recusar,
  };
}
