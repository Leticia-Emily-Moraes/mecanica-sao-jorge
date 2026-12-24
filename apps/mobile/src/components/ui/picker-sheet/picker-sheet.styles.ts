import { StyleSheet, type ViewStyle } from 'react-native';

import {
  borderWidth,
  color,
  iconSize,
  minTouchTarget,
  opacity,
  spacing,
  typography,
} from '@/theme/tokens';

export const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    paddingHorizontal: spacing.md,
    backgroundColor: color.surface.background,
  },
  titleRow: {
    minHeight: minTouchTarget + spacing.md,
    justifyContent: 'center',
    // Espaço do X de fechar, que se posiciona no canto.
    paddingRight: minTouchTarget,
  },
  title: {
    fontFamily: typography.stateTitle.fontFamily,
    fontSize: typography.stateTitle.fontSize,
    color: color.text.primary,
  },
  option: {
    minHeight: minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.s12,
    borderBottomWidth: borderWidth.hairline,
    borderBottomColor: color.border.divider,
  },
  pressed: {
    opacity: opacity.pressed,
  },
  optionLabel: {
    flex: 1,
    fontFamily: typography.input.fontFamily,
    fontSize: typography.input.fontSize,
    color: color.text.primary,
  },
});

export const visual = {
  iconSize: iconSize.row,
  iconColor: color.text.primary,
} as const;

/** A folha cobre a tela inteira: respeita a ilha dinâmica e a barra de início. */
export function sheetInsets(insets: { readonly top: number; readonly bottom: number }): ViewStyle {
  return { paddingTop: insets.top, paddingBottom: insets.bottom };
}
