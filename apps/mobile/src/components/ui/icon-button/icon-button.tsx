import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactElement, Ref } from 'react';
import { Pressable, View } from 'react-native';

import { useFocusRing } from '@/theme/use-focus-ring';

import { styles, visual } from './icon-button.styles';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export interface IconButtonProps {
  readonly icon: IconName;
  /** Nome acessível: o ícone sozinho não diz nada ao leitor de tela. */
  readonly accessibilityLabel: string;
  readonly onPress: () => void;
  readonly disabled?: boolean;
  /** `danger`: ação que tira algo (lixeira do item da OS). */
  readonly tone?: 'default' | 'danger';
  /** Ref do controle, para devolver o foco ao fechar o popup aberto por ele. */
  readonly triggerRef?: Ref<View>;
}

/**
 * Ação só com ícone dentro de outro controle (ex.: mostrar/ocultar senha no
 * campo). Sem fundo, com alvo de toque mínimo e anel de foco.
 */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  disabled = false,
  tone = 'default',
  triggerRef,
}: IconButtonProps): ReactElement {
  const { focusRingStyle, onFocus, onBlur } = useFocusRing();

  return (
    <View style={[styles.ringWrapper, focusRingStyle]}>
      <Pressable
        ref={triggerRef}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onFocus={onFocus}
        onBlur={onBlur}
        onPress={onPress}
        style={[styles.button, disabled && styles.disabled]}
      >
        <Ionicons
          name={icon}
          size={visual.iconSize}
          color={tone === 'danger' ? visual.dangerColor : visual.iconColor}
        />
      </Pressable>
    </View>
  );
}
