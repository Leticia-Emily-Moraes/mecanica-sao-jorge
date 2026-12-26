import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/hooks/use-announce';
import { t } from '@/i18n/strings';

import { styles } from './payments-list-footer.styles';

export interface PaymentsListFooterProps {
  readonly loading: boolean;
  readonly failed: boolean;
  readonly onRetry: () => void;
}

/** Rodapé da lista de parcelas: próxima página em andamento ou com falha. */
export function PaymentsListFooter({
  loading,
  failed,
  onRetry,
}: PaymentsListFooterProps): ReactElement | null {
  const carregando = t('inicio.pagamentos.mais.carregando');
  const erro = t('inicio.pagamentos.mais.erro');
  useAnnounce(loading ? carregando : failed ? erro : null);

  if (loading) {
    return (
      <View style={styles.footer}>
        <Text style={styles.text}>{carregando}</Text>
      </View>
    );
  }
  if (!failed) {
    return null;
  }
  return (
    <View style={styles.footer}>
      <Text style={styles.text}>{erro}</Text>
      <Button
        label={t('inicio.pagamentos.erro.tentar')}
        accessibilityLabel={t('inicio.pagamentos.mais.tentarRotulo')}
        onPress={onRetry}
        variant="secondary"
      />
    </View>
  );
}
