import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { styles } from './empty-card.styles';

export interface EmptyCardProps {
  /** Sem título o vazio é uma frase só, centralizada e com contorno tracejado (F28 D4). */
  readonly title?: string;
  readonly message: string;
}

/**
 * Vazio dentro de uma seção ("Nenhum veículo cadastrado", "Nenhuma OS neste
 * veículo"): a tela continua visível em volta. É lido de uma vez, título e mensagem.
 */
export function EmptyCard({ title, message }: EmptyCardProps): ReactElement {
  const single = title === undefined;
  return (
    <View
      testID="empty-card"
      accessible
      accessibilityLabel={single ? message : `${title}. ${message}`}
      style={[styles.card, single && styles.cardSingle]}
    >
      {single ? null : <Text style={styles.title}>{title}</Text>}
      <Text style={[styles.message, single && styles.messageSingle]}>{message}</Text>
    </View>
  );
}
