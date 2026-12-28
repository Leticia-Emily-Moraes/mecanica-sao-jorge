import { StyleSheet } from 'react-native';

import {
  borderWidth,
  color,
  focusRingRadius,
  minTouchTarget,
  radius,
  size,
  spacing,
  typography,
} from '@/theme/tokens';

export const styles = StyleSheet.create({
  // Sem isto a rolagem horizontal cresce e toma a altura da lista, ou encolhe e
  // corta os chips com a fonte ampliada.
  scroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  content: {
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  ring: {
    borderRadius: focusRingRadius,
  },
  touch: {
    minHeight: minTouchTarget,
    minWidth: minTouchTarget,
    justifyContent: 'center',
  },
  chip: {
    minHeight: size.buttonCompact,
    minWidth: size.notice + spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.s14,
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
    borderColor: color.border.default,
    backgroundColor: color.surface.default,
  },
  chipSelected: {
    borderColor: color.surface.brand,
    backgroundColor: color.surface.brand,
  },
  label: {
    fontFamily: typography.chip.fontFamily,
    fontSize: typography.chip.fontSize,
    color: color.text.primary,
  },
  labelSelected: {
    fontFamily: typography.chipSelected.fontFamily,
    color: color.text.onBrand,
  },
});
