import { Ionicons } from '@expo/vector-icons';
import { forwardRef, type ReactElement, useImperativeHandle } from 'react';
import { AccessibilityInfo, findNodeHandle, Pressable, Text, View } from 'react-native';

import { useRestoreFocusOnClose } from '@/hooks/use-restore-focus-on-close';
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
  /** O seletor deste campo está aberto; ao fechar, o foco volta para cá. */
  readonly open?: boolean;
  readonly onPress: () => void;
}

/** Campo que abre uma lista de opções, com a caixa e o erro do `TextField`. */
export const SelectField = forwardRef<SelectFieldHandle, SelectFieldProps>(function SelectField(
  { label, placeholder, value, errorMessage, disabled = false, open = false, onPress },
  ref,
): ReactElement {
  const { focused, onFocus, onBlur } = useFocusRing();
  const boxRef = useRestoreFocusOnClose(open);
  const hasError = Boolean(errorMessage);
  const shown = value ?? placeholder;

  useImperativeHandle(
    ref,
    () => ({
      focus: (): void => {
        onFocus();
        const handle = findNodeHandle(boxRef.current);
        if (typeof handle === 'number') {
          AccessibilityInfo.setAccessibilityFocus(handle);
        }
      },
    }),
    [boxRef, onFocus],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        ref={boxRef}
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
        <Text style={[styles.value, value === undefined && styles.placeholder]}>{shown}</Text>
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
