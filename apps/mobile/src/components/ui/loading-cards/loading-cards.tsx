import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { styles } from './loading-cards.styles';

export interface LoadingCardsProps {
  /** Frase visível e nome do progresso; quem usa anuncia. */
  readonly label: string;
  readonly count: number;
  /** `compact`: vaga (F53, 12 na vertical, frase ao centro); `regular`: parcela (F54). */
  readonly density: 'compact' | 'regular';
  readonly testID: string;
}

/** Esqueleto dos cartões de uma seção em carregamento, com a frase embaixo. */
export function LoadingCards({ label, count, density, testID }: LoadingCardsProps): ReactElement {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      style={styles.list}
    >
      {Array.from({ length: count }, (_, posicao) => (
        <View
          key={posicao}
          testID={testID}
          style={[styles.card, density === 'compact' && styles.compact]}
        >
          <View style={[styles.line, styles.shortLine]} />
          <View style={[styles.line, styles.longLine]} />
        </View>
      ))}
      <Text style={[styles.text, density === 'regular' && styles.textStart]}>{label}</Text>
    </View>
  );
}
