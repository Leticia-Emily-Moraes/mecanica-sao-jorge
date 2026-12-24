import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { InlineAlert } from '@/components/ui/inline-alert';
import { t } from '@/i18n/strings';
import type { StatusOs } from '@/services/orders-types';

import { styles } from './order-parcels-section.styles';

/**
 * Seção "Parcelas" sem lista: a API ainda não devolve as parcelas da OS. Em OS
 * finalizada ou entregue ela não aparece, para não afirmar o que não se sabe.
 */
export function OrderParcelsSection({
  status,
}: {
  readonly status: StatusOs;
}): ReactElement | null {
  if (status === 'FINALIZADA' || status === 'ENTREGUE') {
    return null;
  }
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>
        {t('os.detalhe.parcelas.titulo')}
      </Text>
      <InlineAlert
        message={t(
          status === 'CANCELADA' ? 'os.detalhe.parcelas.cancelada' : 'os.detalhe.parcelas.aviso',
        )}
        tone="info"
        flush
      />
    </View>
  );
}
