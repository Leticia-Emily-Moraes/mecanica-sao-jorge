import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { formatarMoeda } from '@/formatters/currency';
import { t } from '@/i18n/strings';

import { styles } from './order-totals-card.styles';

export interface OrderTotalsCardProps {
  readonly subtotalServicos: number;
  readonly subtotalPecas: number;
  readonly desconto: number;
  readonly valorTotal: number;
}

/** Totais da OS (F28 D1). Os quatro valores vêm da API: aqui nada é somado. */
export function OrderTotalsCard({
  subtotalServicos,
  subtotalPecas,
  desconto,
  valorTotal,
}: OrderTotalsCardProps): ReactElement {
  return (
    <View style={styles.card}>
      <Line label={t('os.detalhe.servicos')} value={formatarMoeda(subtotalServicos)} />
      <Line label={t('os.detalhe.pecas')} value={formatarMoeda(subtotalPecas)} />
      <Line
        label={t('os.detalhe.desconto.rotulo')}
        value={t('os.detalhe.desconto.valor', { valor: formatarMoeda(desconto) })}
      />
      <View style={styles.divider} />
      <Line label={t('os.detalhe.total')} value={formatarMoeda(valorTotal)} strong />
    </View>
  );
}

function Line({
  label,
  value,
  strong = false,
}: {
  readonly label: string;
  readonly value: string;
  readonly strong?: boolean;
}): ReactElement {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.line}>
      <Text style={[styles.label, strong && styles.strong]}>{label}</Text>
      <Text style={[styles.value, strong && styles.strong]}>{value}</Text>
    </View>
  );
}
