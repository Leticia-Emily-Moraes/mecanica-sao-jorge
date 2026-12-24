import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { StatusBadge } from '@/components/ui/status-badge';
import { formatarNumeroDaOs } from '@/formatters/order-number';
import { formatarStatusDaOs, nomeDoStatusDaOs, tomDoStatusDaOs } from '@/formatters/os-status';
import { t } from '@/i18n/strings';
import type { StatusOs } from '@/services/orders-types';

import { styles } from './order-current-status-card.styles';

export interface OrderCurrentStatusCardProps {
  readonly ordemId: number;
  readonly status: StatusOs;
}

/** "OS #0207 · Status atual" com o selo (F28 T1 e T3), lido como um bloco só. */
export function OrderCurrentStatusCard({
  ordemId,
  status,
}: OrderCurrentStatusCardProps): ReactElement {
  const numero = formatarNumeroDaOs(ordemId);
  return (
    <View
      accessible
      accessibilityLabel={t('os.status.atual.rotulo', {
        numero,
        status: nomeDoStatusDaOs(status),
      })}
      style={styles.card}
    >
      <Text style={styles.label}>{t('os.status.atual', { numero })}</Text>
      <StatusBadge label={formatarStatusDaOs(status)} tone={tomDoStatusDaOs(status)} />
    </View>
  );
}
