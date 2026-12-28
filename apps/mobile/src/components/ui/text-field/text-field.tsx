import { Ionicons } from '@expo/vector-icons';
import { forwardRef, type ReactElement, type ReactNode, useEffect } from 'react';
import type { KeyboardTypeOptions, TextInputProps } from 'react-native';
import { AccessibilityInfo, Text, TextInput, useWindowDimensions, View } from 'react-native';

import { useFocusRing } from '@/theme/use-focus-ring';

import { styles, TOUCH_SLOP, visual } from './text-field.styles';

export interface TextFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChangeText: (value: string) => void;
  readonly placeholder?: string;
  readonly errorMessage?: string;
  /** Borda de erro sem mensagem própria (ex.: credencial inválida marca os dois campos). */
  readonly invalid?: boolean;
  readonly secureTextEntry?: boolean;
  readonly editable?: boolean;
  readonly keyboardType?: KeyboardTypeOptions;
  readonly autoCapitalize?: TextInputProps['autoCapitalize'];
  readonly textContentType?: TextInputProps['textContentType'];
  readonly rightAccessory?: ReactNode;
  readonly accessibilityLabel?: string;
  /** Ajuda sob o campo (fica no nome acessível, mas some quando há erro). */
  readonly helperText?: string;
  /** Caixa de 76 com várias linhas (ex.: endereço). */
  readonly multiline?: boolean;
  readonly maxLength?: number;
  readonly autoComplete?: TextInputProps['autoComplete'];
  /** Android: `no` tira o campo do serviço de preenchimento automático. */
  readonly importantForAutofill?: TextInputProps['importantForAutofill'];
  readonly autoCorrect?: boolean;
  readonly returnKeyType?: TextInputProps['returnKeyType'];
  readonly onSubmitEditing?: () => void;
  /** Erro da F27: fundo tingido, ícone de alerta e a ajuda continua visível. */
  readonly detailedError?: boolean;
  /** Texto fixo antes do valor digitado (ex.: "R$"); some com o campo vazio. */
  readonly prefix?: string;
  /** Sem margem embaixo: o espaço vem do `gap` do formulário. */
  readonly flush?: boolean;
}

/**
 * Campo de texto: rótulo acima, caixa de 46 com raio 8. Foco e erro trocam a
 * borda de 1 px por 2 px Crail; o espaço das duas larguras é sempre reservado
 * para o layout não pular.
 */
export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  {
    label,
    value,
    onChangeText,
    placeholder,
    errorMessage,
    invalid = false,
    secureTextEntry,
    editable = true,
    keyboardType,
    autoCapitalize,
    textContentType,
    rightAccessory,
    accessibilityLabel,
    helperText,
    multiline = false,
    maxLength,
    autoComplete,
    importantForAutofill,
    autoCorrect,
    returnKeyType,
    onSubmitEditing,
    detailedError = false,
    prefix,
    flush = false,
  },
  ref,
): ReactElement {
  const { focusRingStyle, focused, onFocus, onBlur } = useFocusRing();
  const { fontScale } = useWindowDimensions();
  useEffect(() => {
    if (errorMessage !== undefined) {
      AccessibilityInfo.announceForAccessibility(errorMessage);
    }
  }, [errorMessage]);
  const hasError = invalid || Boolean(errorMessage);
  const highlighted = focused || hasError;
  const detail =
    detailedError && errorMessage && helperText
      ? `${errorMessage}, ${helperText}`
      : (errorMessage ?? helperText);
  const inputAccessibilityLabel = accessibilityLabel ?? (detail ? `${label}, ${detail}` : label);

  return (
    <View style={[styles.container, flush && styles.flush]}>
      <Text style={styles.label}>{label}</Text>
      {/* Foco e erro têm a mesma borda: o anel diz qual campo com erro está focado. O nó
          existe sempre, para o campo não ser remontado ao ganhar o anel. */}
      <View
        testID="text-field-ring"
        collapsable={false}
        style={focused && hasError ? [styles.ring, focusRingStyle] : undefined}
      >
        <View
          testID="text-field-box"
          style={[
            styles.inputRow,
            multiline && styles.inputRowMultiline,
            highlighted ? styles.inputRowHighlighted : styles.inputRowIdle,
            !editable && styles.inputRowDisabled,
            detailedError && hasError && styles.inputRowTinted,
          ]}
        >
          {prefix !== undefined && value !== '' ? (
            <Text style={styles.prefix}>{prefix}</Text>
          ) : null}
          <TextInput
            // Refaz a medida quando o tamanho do texto muda com o app aberto.
            key={fontScale}
            ref={ref}
            value={value}
            onChangeText={onChangeText}
            onFocus={onFocus}
            onBlur={onBlur}
            editable={editable}
            placeholder={placeholder}
            placeholderTextColor={
              detailedError && hasError ? visual.placeholderError : visual.placeholder
            }
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize}
            textContentType={textContentType}
            autoComplete={autoComplete}
            importantForAutofill={importantForAutofill}
            autoCorrect={autoCorrect}
            maxLength={maxLength}
            multiline={multiline}
            returnKeyType={returnKeyType}
            onSubmitEditing={onSubmitEditing}
            accessibilityLabel={inputAccessibilityLabel}
            accessibilityState={{ disabled: !editable }}
            hitSlop={TOUCH_SLOP}
            style={[styles.input, multiline && styles.inputMultiline]}
          />
          {rightAccessory}
        </View>
      </View>
      {errorMessage ? (
        <View style={styles.errorRow}>
          {detailedError ? (
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Ionicons name="warning-outline" size={visual.errorIconSize} color={visual.error} />
            </View>
          ) : null}
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
            {errorMessage}
          </Text>
        </View>
      ) : null}
      {helperText && (!errorMessage || detailedError) ? (
        <Text style={styles.helper}>{helperText}</Text>
      ) : null}
    </View>
  );
});
