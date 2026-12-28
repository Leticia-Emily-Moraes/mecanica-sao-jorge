import { StyleSheet } from 'react-native';

import { color, spacing, typography } from '@/theme/tokens';

export const visual = {
  errorIconSize: typography.badge.fontSize,
  errorColor: color.text.error,
} as const;

export const styles = StyleSheet.create({
  container: {
    gap: spacing.s6,
  },
  label: {
    fontFamily: typography.fieldLabel.fontFamily,
    fontSize: typography.fieldLabel.fontSize,
    color: color.text.secondary,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  error: {
    flexShrink: 1,
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.error,
  },
});
