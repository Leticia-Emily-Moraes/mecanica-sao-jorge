import { StyleSheet } from 'react-native';

import {
  borderWidth,
  color,
  focusRingOffset,
  focusRingRadius,
  focusRingWidth,
  glyph,
  iconSize,
  minTouchTarget,
  opacity,
  radius,
  size,
  spacing,
  typography,
} from '@/theme/tokens';

export const styles = StyleSheet.create({
  ring: {
    borderRadius: focusRingRadius,
    margin: -(focusRingWidth + focusRingOffset),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s10,
    minHeight: minTouchTarget,
    padding: spacing.s12,
    backgroundColor: color.surface.default,
    borderWidth: borderWidth.hairline,
    borderColor: color.border.divider,
    borderRadius: radius.sm,
  },
  pressed: {
    opacity: opacity.pressed,
  },
  icon: {
    width: size.iconButton,
    height: size.iconButton,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCar: {
    backgroundColor: color.surface.brand,
  },
  iconFree: {
    backgroundColor: color.surface.neutral,
  },
  freeLetter: {
    fontFamily: typography.freeSlot.fontFamily,
    fontSize: typography.freeSlot.fontSize,
    color: color.text.primary,
  },
  texts: {
    flex: 1,
    // Intervalo de 1 entre as linhas, como no frame.
    gap: borderWidth.hairline,
  },
  overline: {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.secondary,
  },
  title: {
    fontFamily: typography.label.fontFamily,
    fontSize: typography.label.fontSize,
    color: color.text.primary,
  },
});

export const visual = {
  iconSize: iconSize.row,
  iconColor: color.text.onBrand,
  freeLetter: glyph.freeSlot,
} as const;
