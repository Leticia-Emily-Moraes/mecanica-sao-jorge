import { StyleSheet } from 'react-native';

import { color, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  title: {
    fontFamily: typography.orderNumber.fontFamily,
    fontSize: typography.orderNumber.fontSize,
    color: color.text.primary,
  },
});
