import { StyleSheet } from 'react-native';

import {
  borderWidth,
  color,
  focusRingOffset,
  focusRingRadius,
  focusRingWidth,
  minTouchTarget,
  radius,
  size,
  spacing,
  typography,
} from '@/theme/tokens';

export const styles = StyleSheet.create({
  group: {
    gap: spacing.sm,
  },
  ring: {
    borderRadius: focusRingRadius,
    margin: -(focusRingWidth + focusRingOffset),
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s12,
    minHeight: minTouchTarget,
    // A borda cresce 1 px quando marcada; o respiro encolhe junto para nada pular.
    padding: spacing.s12,
    borderWidth: borderWidth.hairline,
    borderColor: color.border.default,
    borderRadius: radius.sm,
    backgroundColor: color.surface.default,
  },
  optionSelected: {
    padding: spacing.s12 - (borderWidth.field - borderWidth.hairline),
    borderWidth: borderWidth.field,
    borderColor: color.focus.ring,
  },
  radio: {
    width: size.radio,
    height: size.radio,
    borderRadius: size.radio / 2,
    borderWidth: borderWidth.field,
    borderColor: color.border.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: color.surface.brand,
  },
  radioDot: {
    width: size.radioDot,
    height: size.radioDot,
    borderRadius: size.radioDot / 2,
    backgroundColor: color.surface.brand,
  },
  texts: {
    flex: 1,
    gap: spacing.xs,
  },
  badge: {
    alignSelf: 'flex-start',
  },
  help: {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.secondary,
  },
});
