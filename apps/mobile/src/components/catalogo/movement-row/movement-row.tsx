import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { formatarDataHora } from '@/formatters/date-time';
import { type ChaveTexto, t } from '@/i18n/strings';
import type { Movimentacao, TipoDeMovimentacao } from '@/services/stock-movements-types';

import { styles } from './movement-row.styles';

const TEXTO_DO_TIPO: Readonly<Record<TipoDeMovimentacao, ChaveTexto>> = {
  ENTRADA: 'catalogo.movimentacao.tipo.entrada',
  SAIDA: 'catalogo.movimentacao.tipo.saida',
  AJUSTE: 'catalogo.movimentacao.tipo.ajuste',
};

export interface MovementRowProps {
  readonly movimentacao: Movimentacao;
}

function comSinal(quantidade: number): string {
  let sinal = '';
  if (quantidade > 0) {
    sinal = '+';
  } else if (quantidade < 0) {
    sinal = '−';
  }
  return t('catalogo.historico.quantidade', { sinal, quantidade: Math.abs(quantidade) });
}

export function MovementRow({ movimentacao }: MovementRowProps): ReactElement {
  const tipo = t(TEXTO_DO_TIPO[movimentacao.tipo]);
  const quantidade = comSinal(movimentacao.quantidade);
  const data = formatarDataHora(movimentacao.criadoEm);
  const { motivo } = movimentacao;
  const destaque = movimentacao.tipo === 'ENTRADA' && styles.entry;

  return (
    <View
      accessible
      accessibilityLabel={t('catalogo.historico.item', { tipo, quantidade, motivo, data })}
      style={styles.row}
    >
      <View style={styles.header}>
        <Text style={[styles.type, destaque]}>{tipo}</Text>
        <Text style={[styles.type, destaque]}>{quantidade}</Text>
      </View>
      <Text style={styles.secondary}>{motivo}</Text>
      <Text style={styles.secondary}>{data}</Text>
    </View>
  );
}
