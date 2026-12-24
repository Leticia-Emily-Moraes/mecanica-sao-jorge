import { StyleSheet } from 'react-native';

import { borderWidth, color, radius, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  card: {
    borderWidth: borderWidth.hairline,
    borderColor: color.border.divider,
    borderRadius: radius.md,
    backgroundColor: color.surface.default,
    padding: spacing.s14,
    gap: spacing.s6,
    alignItems: 'flex-start',
  },
  title: {
    fontFamily: typography.cardTitle.fontFamily,
    fontSize: typography.cardTitle.fontSize,
    color: color.text.primary,
  },
  balance: {
    fontFamily: typography.rowLabel.fontFamily,
    fontSize: typography.rowLabel.fontSize,
    color: color.text.secondary,
  },
});
