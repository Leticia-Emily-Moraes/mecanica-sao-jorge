import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { StatusBadge } from '@/components/ui/status-badge';
import { t } from '@/i18n/strings';

import { styles } from './part-summary.styles';

export interface PartSummaryProps {
  readonly titulo: string;
  /** `null`: saldo ainda desconhecido. */
  readonly quantidade: number | null;
  readonly minimo: number | null;
  readonly estoqueBaixo?: boolean;
}

export function PartSummary({
  titulo,
  quantidade,
  minimo,
  estoqueBaixo = false,
}: PartSummaryProps): ReactElement {
  const saldo =
    quantidade === null || minimo === null
      ? null
      : t('catalogo.movimentacao.saldoAtual', { quantidade, minimo });
  const alerta = estoqueBaixo ? t('catalogo.pecas.estoqueBaixo') : null;

  return (
    <View
      accessible
      accessibilityLabel={[titulo, saldo, alerta].filter((parte) => parte !== null).join(', ')}
      style={styles.card}
    >
      <Text style={styles.title}>{titulo}</Text>
      {saldo === null ? null : <Text style={styles.balance}>{saldo}</Text>}
      {alerta === null ? null : <StatusBadge label={alerta} tone="lowStock" />}
    </View>
  );
}
