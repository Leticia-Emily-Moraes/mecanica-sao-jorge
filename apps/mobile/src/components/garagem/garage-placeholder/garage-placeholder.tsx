import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/hooks/use-announce';
import { t } from '@/i18n/strings';

import { styles } from './garage-placeholder.styles';

const ESQUELETOS = [1, 2, 3] as const;

export interface GarageLoadErrorProps {
  readonly onRetry: () => void;
}

/** Carregando só a seção Garagem (A2): três esqueletos e a frase. */
export function GarageLoading(): ReactElement {
  const frase = t('inicio.garagem.carregando');
  useAnnounce(frase);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={frase}
      accessibilityState={{ busy: true }}
      style={styles.list}
    >
      {ESQUELETOS.map((posicao) => (
        <View key={posicao} testID="garage-skeleton" style={[styles.card, styles.skeleton]}>
          <View style={[styles.line, styles.shortLine]} />
          <View style={[styles.line, styles.longLine]} />
        </View>
      ))}
      <Text style={styles.loadingText}>{frase}</Text>
    </View>
  );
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
