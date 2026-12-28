import { Ionicons } from '@expo/vector-icons';
import type { ReactElement } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';

import { useFocusRing } from '@/theme/use-focus-ring';

import { SEGMENT_SLOP, STACK_FONT_SCALE, styles, visual } from './segmented-control.styles';

export interface SegmentedOption<Value extends string> {
  readonly value: Value;
  readonly label: string;
}

export interface SegmentedControlProps<Value extends string> {
  /** Nome acessível do grupo. */
  readonly label: string;
  readonly options: readonly SegmentedOption<Value>[];
  /** `null`: nada escolhido ainda. */
  readonly value: Value | null;
  readonly onChange: (value: Value) => void;
  /** `tab` troca de seção; `radio` escolhe um valor de formulário. */
  readonly kind: 'tab' | 'radio';
  readonly disabled?: boolean;
  readonly invalid?: boolean;
  /** Ícone de marcação no escolhido, para a escolha não depender só de cor. */
  readonly showCheck?: boolean;
}

export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
  kind,
  disabled = false,
  invalid = false,
  showCheck = false,
}: SegmentedControlProps<Value>): ReactElement {
  // Lado a lado, a fonte ampliada quebra as palavras no meio.
  const empilhado = useWindowDimensions().fontScale > STACK_FONT_SCALE;

  return (
    <View
      accessibilityRole={kind === 'tab' ? 'tablist' : 'radiogroup'}
      accessibilityLabel={label}
      style={[
        styles.group,
        empilhado && styles.groupStacked,
        kind === 'tab' && styles.tabs,
        invalid && styles.invalid,
      ]}
    >
      {options.map((option) => (
        <Segment
          key={option.value}
          label={option.label}
          kind={kind}
          selected={option.value === value}
          checkMark={showCheck && option.value === value}
          disabled={disabled}
          stacked={empilhado}
          onPress={() => onChange(option.value)}
        />
      ))}
    </View>
  );
}

function Segment({
  label,
  kind,
  selected,
  checkMark,
  disabled,
  stacked,
  onPress,
}: {
  readonly label: string;
  readonly kind: 'tab' | 'radio';
  readonly selected: boolean;
  readonly checkMark: boolean;
  readonly disabled: boolean;
  readonly stacked: boolean;
  readonly onPress: () => void;
}): ReactElement {
  const { focusRingStyle, onFocus, onBlur } = useFocusRing();

  return (
    // O anel fica por fora: no mesmo nó, ele apagaria o fundo do segmento escolhido.
    <View style={[styles.ring, stacked && styles.ringStacked, focusRingStyle]}>
      <Pressable
        accessibilityRole={kind}
        accessibilityLabel={label}
        accessibilityState={
          kind === 'tab' ? { selected, disabled } : { checked: selected, selected, disabled }
        }
        disabled={disabled}
        hitSlop={SEGMENT_SLOP}
        onPress={onPress}
        onFocus={onFocus}
        onBlur={onBlur}
        style={[styles.segment, selected && styles.selected]}
      >
        {checkMark ? (
          <View
            testID="segment-check"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Ionicons name="checkmark" size={visual.checkSize} color={visual.checkColor} />
          </View>
        ) : null}
        <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
      </Pressable>
    </View>
  );
}
