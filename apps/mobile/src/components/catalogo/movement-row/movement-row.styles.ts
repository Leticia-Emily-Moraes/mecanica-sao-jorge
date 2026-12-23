import { StyleSheet } from 'react-native';

import { borderWidth, color, radius, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  row: {
    borderWidth: borderWidth.hairline,
    borderColor: color.border.divider,
    borderRadius: radius.md,
    backgroundColor: color.surface.default,
    padding: spacing.s14,
    gap: spacing.s6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  type: {
    fontFamily: typography.cardTitle.fontFamily,
    fontSize: typography.cardTitle.fontSize,
    color: color.text.primary,
  },
  entry: {
    color: color.feedback.success,
  },
  secondary: {
    fontFamily: typography.rowLabel.fontFamily,
    fontSize: typography.rowLabel.fontSize,
    color: color.text.secondary,
  },
});
