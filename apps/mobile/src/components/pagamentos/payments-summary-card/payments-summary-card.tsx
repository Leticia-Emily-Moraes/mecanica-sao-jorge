import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { formatarMoeda } from '@/formatters/currency';
import { t } from '@/i18n/strings';
import type { ResumoDasParcelas } from '@/services/parcelas-types';

import { styles } from './payments-summary-card.styles';

export interface PaymentsSummaryCardProps {
  readonly resumo: ResumoDasParcelas;
}

/** Total a receber e em atraso, como a API devolveu. Lido como um elemento só. */
export function PaymentsSummaryCard({ resumo }: PaymentsSummaryCardProps): ReactElement {
  const total = formatarMoeda(resumo.totalAReceber);
  const atraso = formatarMoeda(resumo.totalEmAtraso);

  return (
    <View
      accessible
      accessibilityLabel={t('inicio.pagamentos.resumo.falado', { total, atraso })}
      style={styles.card}
    >
      <View style={styles.totals}>
        <View style={styles.block}>
          <Text style={styles.label}>{t('inicio.pagamentos.resumo.total')}</Text>
          <Text style={styles.amount}>{total}</Text>
        </View>
        <View style={[styles.block, styles.end]}>
          <Text style={styles.label}>{t('inicio.pagamentos.resumo.atraso')}</Text>
          <Text style={[styles.amount, styles.overdue]}>{atraso}</Text>
        </View>
      </View>
      <View style={styles.divider} />
      <Text style={styles.label}>{t('inicio.pagamentos.resumo.nota')}</Text>
    </View>
  );
}
