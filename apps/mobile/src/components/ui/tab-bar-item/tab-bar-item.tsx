import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactElement } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useFocusRing } from '@/theme/use-focus-ring';

import { styles, toneStyle, visual } from './tab-bar-item.styles';

export type TabBarIconName = ComponentProps<typeof Ionicons>['name'];

export interface TabBarItemProps {
  readonly icon: TabBarIconName;
  /** Rótulo visível sob o ícone. */
  readonly label: string;
  /** Nome acessível. A seleção vem de `selected`; a indisponibilidade entra no texto. */
  readonly accessibilityLabel: string;
  readonly selected: boolean;
  /** Item de placeholder: não navega, fica esmaecido e anunciado como desabilitado. */
  readonly unavailable?: boolean;
  /** Barra em duas linhas: a célula passa a medir o próprio rótulo. */
  readonly wrapped?: boolean;
  readonly onPress?: () => void;
}

/**
 * Item de aba da barra de navegação inferior (F47, `277:5053`): ícone de 22 e
 * rótulo de 11 em colunas de no mínimo 62 de altura. O selecionado fica branco,
 * em SemiBold e com destaque atrás do ícone (não depende só de cor, WCAG
 * 1.4.1) e expõe `selected` ao leitor de tela. Esmaecido quando indisponível e
 * com anel de foco.
 */
export function TabBarItem({
  icon,
  label,
  accessibilityLabel,
  selected,
  unavailable = false,
  wrapped = false,
  onPress,
}: TabBarItemProps): ReactElement {
  const { focusRingStyle, onFocus, onBlur } = useFocusRing({ onBrand: true });
  const tone = selected ? visual.toneSelected : visual.toneIdle;

  return (
    <View style={[styles.cell, wrapped ? styles.cellWrapped : styles.cellInline]}>
      <View style={[styles.ring, focusRingStyle, styles.ringWithoutGap]}>
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel={accessibilityLabel}
          accessibilityState={{ selected, disabled: unavailable }}
          disabled={unavailable}
          onFocus={onFocus}
          onBlur={onBlur}
          onPress={onPress}
          style={styles.pressable}
        >
          <View style={styles.content}>
            <View style={[styles.iconSlot, selected && styles.iconSlotSelected]}>
              <Ionicons
                name={icon}
                size={visual.iconSize}
                color={tone}
                style={unavailable && styles.unavailable}
              />
            </View>
            <Text
              style={[
                styles.label,
                selected ? styles.labelSelected : styles.labelIdle,
                toneStyle(tone),
                unavailable && styles.unavailable,
              ]}
            >
              {label}
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}
