import { Ionicons } from '@expo/vector-icons';
import { forwardRef, type ReactElement, type RefObject, useImperativeHandle, useRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Pressable, Text, View } from 'react-native';

import { useFocusRing } from '@/theme/use-focus-ring';

import { styles, visual } from './select-field.styles';

export interface SelectFieldHandle {
  /** Leva o foco (anel e leitor de tela) ao campo, como `focus()` de um campo de texto. */
  readonly focus: () => void;
}

export interface SelectFieldProps {
  readonly label: string;
  readonly placeholder: string;
  /** Texto da opção escolhida. */
  readonly value?: string;
  readonly errorMessage?: string;
  readonly disabled?: boolean;
  /** O seletor deste campo está aberto. */
  readonly open?: boolean;
  /** Ref da caixa, para quem abre o seletor devolver o foco ao fechar. */
  readonly boxRef?: RefObject<View | null>;
  readonly onPress: () => void;
}

/** Campo que abre uma lista de opções, com a caixa e o erro do `TextField`. */
export const SelectField = forwardRef<SelectFieldHandle, SelectFieldProps>(function SelectField(
  { label, placeholder, value, errorMessage, disabled = false, open = false, boxRef, onPress },
  ref,
): ReactElement {
  const { focused, onFocus, onBlur } = useFocusRing();
  const ownRef = useRef<View | null>(null);
  const box = boxRef ?? ownRef;
  const hasError = Boolean(errorMessage);
  const shown = value ?? placeholder;

  useImperativeHandle(
    ref,
    () => ({
      focus: (): void => {
        onFocus();
        const handle = findNodeHandle(box.current);
        if (typeof handle === 'number') {
          AccessibilityInfo.setAccessibilityFocus(handle);
        }
      },
    }),
    [box, onFocus],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        ref={box}
        testID="select-field-box"
        accessibilityRole="button"
        accessibilityLabel={[label, shown, errorMessage].filter(Boolean).join(', ')}
        accessibilityState={{ disabled, expanded: open }}
        disabled={disabled}
        onPress={onPress}
        onFocus={onFocus}
        onBlur={onBlur}
        style={[
          styles.box,
          focused || hasError ? styles.boxHighlighted : styles.boxIdle,
          disabled && styles.boxDisabled,
          hasError && styles.boxError,
        ]}
      >
        <Text
          style={[
            styles.value,
            value === undefined && styles.placeholder,
            value === undefined && hasError && styles.placeholderError,
          ]}
        >
          {shown}
        </Text>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Ionicons name="chevron-down" size={visual.iconSize} color={visual.iconColor} />
        </View>
      </Pressable>
      {errorMessage ? (
        <View style={styles.errorRow}>
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Ionicons name="warning-outline" size={visual.errorIconSize} color={visual.error} />
          </View>
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
            {errorMessage}
          </Text>
        </View>
      ) : null}
    </View>
  );
});
