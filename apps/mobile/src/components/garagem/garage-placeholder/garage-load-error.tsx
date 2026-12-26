import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/hooks/use-announce';
import { t } from '@/i18n/strings';

import { styles } from './garage-placeholder.styles';

export interface GarageLoadErrorProps {
  readonly onRetry: () => void;
}

/** Erro só da seção Garagem: o resto do Início continua em pé. */
export function GarageLoadError({ onRetry }: GarageLoadErrorProps): ReactElement {
  useAnnounce(t('inicio.garagem.erro.anuncio'));

  return (
    <View testID="garage-load-error" style={[styles.card, styles.error]}>
      <Text style={styles.errorTitle}>{t('inicio.garagem.erro.titulo')}</Text>
      <Text style={styles.errorMessage}>{t('inicio.garagem.erro.mensagem')}</Text>
      <Button
        label={t('inicio.garagem.erro.tentar')}
        accessibilityLabel={t('inicio.garagem.erro.tentarRotulo')}
        onPress={onRetry}
        variant="secondary"
      />
    </View>
  );
}
