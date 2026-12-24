import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { InlineActionButton } from '@/components/ui/inline-action-button';
import { formatarMoeda } from '@/formatters/currency';
import { t } from '@/i18n/strings';

import { styles } from './order-totals-card.styles';

export interface OrderTotalsCardProps {
  readonly subtotalServicos: number;
  readonly subtotalPecas: number;
  readonly desconto: number;
  readonly valorTotal: number;
  /** Com ele, a linha do desconto ganha "Editar". */
  readonly onEditarDesconto?: () => void;
}

/** Totais da OS (F28 D1). Os quatro valores vêm da API: aqui nada é somado. */
export function OrderTotalsCard({
  subtotalServicos,
  subtotalPecas,
  desconto,
  valorTotal,
  onEditarDesconto,
}: OrderTotalsCardProps): ReactElement {
  return (
    <View style={styles.card}>
      <Line label={t('os.detalhe.servicos')} value={formatarMoeda(subtotalServicos)} />
      <Line label={t('os.detalhe.pecas')} value={formatarMoeda(subtotalPecas)} />
      <DiscountLine
        value={t('os.detalhe.desconto.valor', { valor: formatarMoeda(desconto) })}
        onEdit={onEditarDesconto}
      />
      <View style={styles.divider} />
      <Line label={t('os.detalhe.total')} value={formatarMoeda(valorTotal)} strong />
    </View>
  );
}

/** Com "Editar", o link é um controle à parte: o leitor de tela não pode engoli-lo. */
function DiscountLine({
  value,
  onEdit,
}: {
  readonly value: string;
  readonly onEdit?: () => void;
}): ReactElement {
  const label = t('os.detalhe.desconto.rotulo');
  if (onEdit === undefined) {
    return <Line label={label} value={value} />;
  }
  return (
    <View style={styles.line}>
      <View style={styles.editable}>
        <Text accessibilityLabel={`${label}: ${value}`} style={styles.label}>
          {`${label} ·`}
        </Text>
        <InlineActionButton
          variant="link"
          label={t('os.desconto.editar.texto')}
          accessibilityLabel={t('os.desconto.editar')}
          onPress={onEdit}
        />
      </View>
      <Text accessibilityElementsHidden importantForAccessibility="no" style={styles.value}>
        {value}
      </Text>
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
