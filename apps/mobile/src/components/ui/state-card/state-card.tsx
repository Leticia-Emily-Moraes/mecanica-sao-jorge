import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';

import { styles } from './state-card.styles';

export interface StateCardProps {
  readonly title: string;
  readonly message: string;
  /** Só o erro tem ação; sem ela, o cartão é lido como um bloco só. */
  readonly action?: {
    readonly label: string;
    readonly accessibilityLabel: string;
    readonly onPress: () => void;
  };
  readonly testID?: string;
}

/** Cartão de erro ou de vazio de uma seção: o resto da tela continua em pé. */
export function StateCard({ title, message, action, testID }: StateCardProps): ReactElement {
  return (
    <View testID={testID} accessible={action === undefined} style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {action === undefined ? null : (
        <Button
          label={action.label}
          accessibilityLabel={action.accessibilityLabel}
          onPress={action.onPress}
          variant="secondary"
        />
      )}
    </View>
  );
}
