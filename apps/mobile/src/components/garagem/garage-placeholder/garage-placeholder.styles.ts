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
  skeleton: {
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
  loadingText: {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.secondary,
    textAlign: 'center',
  },
  error: {
    alignItems: 'stretch',
  },
  errorTitle: {
    fontFamily: typography.label.fontFamily,
    fontSize: typography.label.fontSize,
    color: color.text.primary,
    textAlign: 'center',
  },
  errorMessage: {
    fontFamily: typography.rowLabel.fontFamily,
    fontSize: typography.rowLabel.fontSize,
    color: color.text.secondary,
    textAlign: 'center',
  },
});
