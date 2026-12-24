import { StyleSheet } from 'react-native';

import {
  borderWidth,
  color,
  focusRingOffset,
  focusRingRadius,
  focusRingWidth,
  radius,
  size,
  spacing,
  typography,
} from '@/theme/tokens';

export const styles = StyleSheet.create({
  ring: {
    borderRadius: focusRingRadius,
    margin: -(focusRingWidth + focusRingOffset),
    marginBottom: spacing.s12 - (focusRingWidth + focusRingOffset),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: size.toggleRow,
    paddingHorizontal: spacing.s14,
    borderWidth: borderWidth.hairline,
    borderColor: color.border.divider,
    borderRadius: radius.sm,
    backgroundColor: color.surface.default,
  },
  texts: {
    flexShrink: 1,
    gap: spacing.xs,
  },
  label: {
    fontFamily: typography.fieldLabel.fontFamily,
    fontSize: typography.fieldLabel.fontSize,
    color: color.text.secondary,
  },
  value: {
    fontFamily: typography.label.fontFamily,
    fontSize: typography.label.fontSize,
    color: color.text.primary,
  },
});

export const visual = {
  track: { true: color.feedback.success, false: color.border.default },
  thumb: color.surface.default,
} as const;
