import { forwardRef, type ReactElement } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';

import { useFocusRing } from '@/theme/use-focus-ring';

import { styles, visual } from './toggle-row.styles';

export interface ToggleRowProps {
  readonly label: string;
  /** Estado escrito (não depende só da posição nem da cor). */
  readonly valueLabel: string;
  readonly checked: boolean;
  readonly onToggle: (next: boolean) => void;
  readonly disabled?: boolean;
}

/** Linha inteira tocável como interruptor; o `Switch` é só o desenho. */
export const ToggleRow = forwardRef<View, ToggleRowProps>(function ToggleRow(
  { label, valueLabel, checked, onToggle, disabled = false },
  ref,
): ReactElement {
  const { focusRingStyle, onFocus, onBlur } = useFocusRing();

  return (
    // O anel fica por fora: no mesmo nó, ele apagaria a borda e o fundo da linha.
    <View style={[styles.ring, focusRingStyle]}>
      <Pressable
        ref={ref}
        accessibilityRole="switch"
        accessibilityLabel={`${label}: ${valueLabel}`}
        accessibilityState={{ checked, disabled }}
        disabled={disabled}
        onPress={() => onToggle(!checked)}
        onFocus={onFocus}
        onBlur={onBlur}
        style={styles.row}
      >
        <View style={styles.texts}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{valueLabel}</Text>
        </View>
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Switch
            value={checked}
            trackColor={visual.track}
            thumbColor={visual.thumb}
            ios_backgroundColor={visual.track.false}
          />
        </View>
      </Pressable>
    </View>
  );
});
