import { StyleSheet } from 'react-native';

import { color, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  footer: {
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  text: {
    fontFamily: typography.label.fontFamily,
    fontSize: typography.label.fontSize,
    color: color.text.secondary,
    textAlign: 'center',
  },
});

export const visual = {
  spinner: color.text.primary,
} as const;
