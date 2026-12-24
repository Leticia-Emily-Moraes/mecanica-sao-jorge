import type { ReactElement } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { useFocusRing } from '@/theme/use-focus-ring';

import { styles } from './filter-chips.styles';

export interface FilterChipOption<Valor extends string> {
  readonly value: Valor;
  readonly label: string;
}

export interface FilterChipsProps<Valor extends string> {
  /** Nome do grupo para o leitor de tela. */
  readonly label: string;
  readonly options: ReadonlyArray<FilterChipOption<Valor>>;
  readonly value: Valor;
  readonly onChange: (value: Valor) => void;
}

/**
 * Chips de filtro em linha rolável, um selecionado por vez (grupo de opções).
 * A seleção vai no preenchimento, no peso do texto e no estado acessível.
 */
export function FilterChips<Valor extends string>({
  label,
  options,
  value,
  onChange,
}: FilterChipsProps<Valor>): ReactElement {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {options.map((option) => (
        <Chip
          key={option.value}
          label={option.label}
          selected={option.value === value}
          onPress={() => onChange(option.value)}
        />
      ))}
    </ScrollView>
  );
}

function Chip({
  label,
  selected,
  onPress,
}: {
  readonly label: string;
  readonly selected: boolean;
  readonly onPress: () => void;
}): ReactElement {
  const { focusRingStyle, onFocus, onBlur } = useFocusRing();

  return (
    <View style={[styles.ring, focusRingStyle]}>
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={label}
        accessibilityState={{ checked: selected, selected }}
        onPress={onPress}
        onFocus={onFocus}
        onBlur={onBlur}
        style={styles.touch}
      >
        <View testID="filter-chip" style={[styles.chip, selected && styles.chipSelected]}>
          <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
        </View>
      </Pressable>
    </View>
  );
}
