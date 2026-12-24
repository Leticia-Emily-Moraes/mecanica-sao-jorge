import type { ReactElement, ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { useFocusRing } from '@/theme/use-focus-ring';

import { styles } from './list-card.styles';

export interface ListCardProps {
  /** Resumo falado do cartão inteiro, lido como um item só. */
  readonly accessibilityLabel: string;
  readonly accessibilityHint?: string;
  /** Sem ele o corpo não é tocável. */
  readonly onPress?: () => void;
  /** Contorno tracejado e fundo neutro (registro inativo). */
  readonly muted?: boolean;
  readonly children: ReactNode;
  /** Ação própria do cartão, irmã do corpo (nunca botão dentro de botão). */
  readonly footer?: ReactNode;
}

export function ListCard({
  accessibilityLabel,
  accessibilityHint,
  onPress,
  muted = false,
  children,
  footer,
}: ListCardProps): ReactElement {
  const { focusRingStyle, onFocus, onBlur } = useFocusRing();

  return (
    // O anel fica por fora: no mesmo nó, ele apagaria a borda e o fundo do cartão.
    <View style={[styles.ring, focusRingStyle]}>
      <View testID="list-card" style={[styles.card, muted && styles.muted]}>
        {onPress ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityHint={accessibilityHint}
            onPress={onPress}
            onFocus={onFocus}
            onBlur={onBlur}
            style={({ pressed }) => [styles.body, pressed && styles.pressed]}
          >
            {children}
          </Pressable>
        ) : (
          <View accessible accessibilityLabel={accessibilityLabel} style={styles.body}>
            {children}
          </View>
        )}
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </View>
    </View>
  );
}
