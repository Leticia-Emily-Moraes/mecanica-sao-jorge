import { StyleSheet } from 'react-native';

import { color, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  message: {
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  text: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    color: color.text.secondary,
    textAlign: 'center',
  },
});
