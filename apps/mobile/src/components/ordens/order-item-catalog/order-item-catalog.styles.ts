import { StyleSheet } from 'react-native';

import { color, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  message: {
    paddingVertical: spacing.md,
    gap: spacing.s10,
  },
  text: {
    fontFamily: typography.input.fontFamily,
    fontSize: typography.input.fontSize,
    color: color.text.secondary,
  },
});
