import type { TextStyle } from 'react-native';
import { StyleSheet } from 'react-native';

import {
  color,
  iconSize,
  layout,
  opacity,
  radius,
  size,
  spacing,
  typography,
} from '@/theme/tokens';

export const styles = StyleSheet.create({
  // Sem folga na célula nem no anel: em 320 sobram 60 para "Financeiro" (55).
  // `flexGrow` (e não `flex`) nos filhos deixa a altura crescer com a fonte.
  cell: {
    minHeight: size.tabBar,
  },
  cellInline: {
    flex: 1,
  },
  // Duas linhas: cada célula mede o próprio rótulo. Sem `flex` aqui: no Yoga ele
  // zera a base mesmo com `flexBasis: 'auto'`, e a barra não quebra.
  cellWrapped: {
    flexGrow: 1,
    minWidth: layout.tabCellMinWidth,
    // Em duas linhas o conteúdo preenche a célula: sem isto o destaque encosta no topo.
    paddingVertical: spacing.xs,
  },
  ring: {
    flexGrow: 1,
    borderRadius: radius.tabFocus,
  },
  // Vem depois do anel de foco, que é compartilhado e reserva 2 de folga.
  ringWithoutGap: {
    padding: 0,
  },
  pressable: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  iconSlot: {
    width: size.tabHighlightWidth,
    height: size.tabHighlightHeight,
    borderRadius: radius.tabHighlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSlotSelected: {
    backgroundColor: color.surface.onBrandControl,
  },
  unavailable: {
    opacity: opacity.unavailable,
  },
  label: {
    fontFamily: typography.tabLabel.fontFamily,
    fontSize: typography.tabLabel.fontSize,
  },
  labelSelected: {
    fontFamily: typography.tabLabelSelected.fontFamily,
  },
  labelIdle: {
    fontFamily: typography.tabLabel.fontFamily,
  },
});

export const visual = {
  iconSize: iconSize.tab,
  toneSelected: color.text.onBrand,
  toneIdle: color.text.onBrandMuted,
  unavailableOpacity: opacity.unavailable,
} as const;

/** Cor do rótulo igual à do ícone (selecionado ou não). */
export function toneStyle(tone: string): TextStyle {
  return { color: tone };
}
