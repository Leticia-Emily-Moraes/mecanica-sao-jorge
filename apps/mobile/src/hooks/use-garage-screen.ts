import type { RefObject } from 'react';
import { useState } from 'react';
import type { View } from 'react-native';

import { numeroDaVaga } from '@/formatters/slot-number';
import { t } from '@/i18n/strings';
import type { RecusaDeVaga } from '@/services/garage-service';
import type { Vaga } from '@/services/garage-types';

import { useAutoDismiss } from './use-auto-dismiss';
import { type Garagem, useGarage } from './use-garage';
import { useRestoreFocusOnClose } from './use-restore-focus-on-close';

export interface FluxoDeVaga {
  readonly tipo: 'ocupar' | 'liberar';
  readonly vaga: Vaga;
}

export interface AvisoDeVaga {
  readonly tom: 'successOutline' | 'warningOutline';
  readonly mensagem: string;
  readonly anuncio: string;
}

export interface TelaDaGaragem {
  readonly garagem: Garagem;
  readonly vagas: ReadonlyArray<Vaga>;
  readonly fluxo: FluxoDeVaga | null;
  readonly aviso: AvisoDeVaga | null;
  /** Vaga que abriu o último fluxo: é para ela que o foco volta. */
  readonly origemId: number | null;
  readonly triggerRef: RefObject<View | null>;
  readonly abrir: (vaga: Vaga) => void;
  readonly fechar: () => void;
  readonly concluirOcupacao: (vaga: Vaga) => void;
  readonly concluirLiberacao: (vagaId: number) => void;
  readonly recusar: (recusa: Exclude<RecusaDeVaga, 'falha'>) => void;
}

function contarOcupadas(vagas: ReadonlyArray<Vaga>): string {
  return t('inicio.garagem.indicadorFalado', {
    ocupadas: vagas.filter((vaga) => vaga.veiculo !== null).length,
    total: vagas.length,
  });
}

/** O que o Início precisa saber sobre a garagem: vagas, fluxo aberto e aviso de resultado. */
export function useGarageScreen(): TelaDaGaragem {
  const garagem = useGarage();
  const [fluxo, setFluxo] = useState<FluxoDeVaga | null>(null);
  const [aviso, setAviso] = useState<AvisoDeVaga | null>(null);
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
  function concluir(vaga: Vaga, mensagem: string, falada: string): void {
    const proximas = vagas.map((atual) => (atual.id === vaga.id ? vaga : atual));
    garagem.aplicarVaga(vaga);
    garagem.atualizar();
    setFluxo(null);
    setAviso({
      tom: 'successOutline',
      mensagem,
      anuncio: `${falada} ${contarOcupadas(proximas)}.`,
    });
  }

  function concluirOcupacao(vaga: Vaga): void {
    const numero = numeroDaVaga(vaga.numero);
    const veiculo = vaga.veiculo ?? { modelo: '', placa: '' };
    concluir(
      vaga,
      t('inicio.garagem.ocupar.sucesso', {
        numero,
        veiculo: t('inicio.garagem.veiculo', veiculo),
      }),
      t('inicio.garagem.ocupar.sucesso', {
        numero,
        veiculo: t('inicio.garagem.veiculoFalado', veiculo),
      }),
    );
  }

  function concluirLiberacao(vagaId: number): void {
    const vaga = vagas.find((atual) => atual.id === vagaId);
    if (vaga === undefined) {
      garagem.atualizar();
      setFluxo(null);
      return;
    }
    const mensagem = t('inicio.garagem.liberar.sucesso', { numero: numeroDaVaga(vaga.numero) });
    concluir({ ...vaga, veiculo: null, ocupadaDesde: null }, mensagem, mensagem);
  }

  function recusar(recusa: Exclude<RecusaDeVaga, 'falha'>): void {
    const numero = fluxo === null ? '' : numeroDaVaga(fluxo.vaga.numero);
    const mensagem =
      recusa === 'vagaOcupada'
        ? t('inicio.garagem.ocupar.conflito', { numero })
        : recusa === 'naoEncontrado'
          ? t('inicio.garagem.conflito.naoEncontrado')
          : t('inicio.garagem.conflito.simultaneo');
    garagem.atualizar();
    setFluxo(null);
    setAviso({ tom: 'warningOutline', mensagem, anuncio: mensagem });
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
