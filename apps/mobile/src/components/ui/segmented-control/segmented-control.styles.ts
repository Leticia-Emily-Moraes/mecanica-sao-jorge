import { StyleSheet } from 'react-native';

import {
  borderWidth,
  color,
  minTouchTarget,
  radius,
  size,
  spacing,
  typography,
} from '@/theme/tokens';

const SEGMENT_HEIGHT = size.button - 2 * (spacing.xs + borderWidth.hairline);
const SLOP = (minTouchTarget - SEGMENT_HEIGHT) / 2;

export const SEGMENT_SLOP = { top: SLOP, bottom: SLOP };

export const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.xs,
    borderWidth: borderWidth.hairline,
    borderColor: color.border.default,
    borderRadius: radius.dialog,
    backgroundColor: color.surface.default,
  },
  invalid: {
    borderColor: color.border.error,
  },
  segment: {
    flex: 1,
    minHeight: SEGMENT_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  selected: {
    backgroundColor: color.surface.brand,
  },
  label: {
    fontFamily: typography.label.fontFamily,
    fontSize: typography.label.fontSize,
    color: color.text.primary,
  },
  labelSelected: {
    color: color.text.onBrand,
  },
});
