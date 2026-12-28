import { StyleSheet } from 'react-native';

import {
  borderWidth,
  color,
  focusRingOffset,
  focusRingRadius,
  focusRingWidth,
  iconSize,
  minTouchTarget,
  radius,
  size,
  spacing,
  typography,
} from '@/theme/tokens';

const SEGMENT_HEIGHT = size.button - 2 * (spacing.xs + borderWidth.hairline);
const SLOP = (minTouchTarget - SEGMENT_HEIGHT) / 2;

export const SEGMENT_SLOP = { top: SLOP, bottom: SLOP };

/** Acima desta escala de fonte os segmentos ficam um por linha. */
export const STACK_FONT_SCALE = 1.3;

export const visual = { checkSize: iconSize.button, checkColor: color.text.onBrand } as const;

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
  groupStacked: {
    flexDirection: 'column',
  },
  tabs: {
    marginTop: spacing.s14,
  },
  invalid: {
    borderColor: color.border.error,
  },
  ring: {
    flex: 1,
    borderRadius: focusRingRadius,
    margin: -(focusRingWidth + focusRingOffset),
  },
  ringStacked: {
    flex: 0,
  },
  // Ícone e rótulo quebram de linha quando não cabem juntos (360 pt, fonte grande).
  segment: {
    minHeight: SEGMENT_HEIGHT,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.xs,
    alignItems: 'center',
    alignContent: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  selected: {
    backgroundColor: color.surface.brand,
  },
  label: {
    fontFamily: typography.rowLabel.fontFamily,
    fontSize: typography.rowLabel.fontSize,
    color: color.text.primary,
  },
  labelSelected: {
    fontFamily: typography.label.fontFamily,
    color: color.text.onBrand,
  },
});
