import type { ReactElement } from 'react';
import { View } from 'react-native';

import { InlineNotice } from '@/components/ui/inline-notice';
import { numeroDaVaga } from '@/formatters/slot-number';
import type { ResultadoDeVaga } from '@/hooks/use-garage-screen';
import { t } from '@/i18n/strings';

import { styles } from './garage-notice.styles';

export interface GarageNoticeProps {
  readonly resultado: ResultadoDeVaga;
}

interface Textos {
  readonly mensagem: string;
  readonly anuncio: string;
}

function textosDoResultado(resultado: ResultadoDeVaga): Textos {
  const numero = resultado.numero === null ? '' : numeroDaVaga(resultado.numero);

  if (resultado.tipo === 'recusada') {
    const mensagem =
      resultado.recusa === 'vagaOcupada'
        ? t('inicio.garagem.ocupar.conflito', { numero })
        : resultado.recusa === 'naoEncontrado'
          ? t('inicio.garagem.conflito.naoEncontrado')
          : t('inicio.garagem.conflito.simultaneo');
    return { mensagem, anuncio: mensagem };
  }

  const { ocupadas, total } = resultado;
  const contagem = t('inicio.garagem.indicadorFalado', { ocupadas, total });

  if (resultado.tipo === 'liberada') {
    const mensagem = t('inicio.garagem.liberar.sucesso', { numero });
    return { mensagem, anuncio: `${mensagem} ${contagem}.` };
  }

  const { modelo, placa } = resultado.veiculo;
  const frase = (veiculo: string): string =>
    t('inicio.garagem.ocupar.sucesso', { numero, veiculo });

  return {
    mensagem: frase(t('inicio.garagem.veiculo', { modelo, placa })),
    anuncio: `${frase(t('inicio.garagem.veiculoFalado', { modelo, placa }))} ${contagem}.`,
  };
}

/** Aviso do resultado de ocupar ou liberar: escolhe o texto e o tom a partir do estado. */
export function GarageNotice({ resultado }: GarageNoticeProps): ReactElement {
  const recusada = resultado.tipo === 'recusada';
  const { mensagem, anuncio } = textosDoResultado(resultado);

  return (
    <View style={styles.notice}>
      <InlineNotice
        tone={recusada ? 'warningOutline' : 'successOutline'}
        message={mensagem}
        announcement={anuncio}
        assertive={recusada}
      />
    </View>
  );
}
