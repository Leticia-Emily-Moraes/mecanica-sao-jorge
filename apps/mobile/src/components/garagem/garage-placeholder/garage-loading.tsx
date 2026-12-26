import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { useAnnounce } from '@/hooks/use-announce';
import { t } from '@/i18n/strings';

import { styles } from './garage-placeholder.styles';

const ESQUELETOS = [1, 2, 3] as const;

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
