import { StyleSheet } from 'react-native';

import { borderWidth, color, radius, size, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
  },
  card: {
    backgroundColor: color.surface.default,
    borderWidth: borderWidth.hairline,
    borderColor: color.border.divider,
    borderRadius: radius.sm,
    padding: spacing.s14,
    gap: spacing.sm,
  },
  compact: {
    paddingVertical: spacing.s12,
  },
  line: {
    borderRadius: spacing.xs,
    backgroundColor: color.surface.skeleton,
  },
  shortLine: {
    width: size.skeletonShortWidth,
    height: size.skeletonShortHeight,
  },
  longLine: {
    width: size.skeletonLongWidth,
    height: size.skeletonLongHeight,
  },
  text: {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.secondary,
    textAlign: 'center',
  },
  textStart: {
    textAlign: 'left',
  },
});
