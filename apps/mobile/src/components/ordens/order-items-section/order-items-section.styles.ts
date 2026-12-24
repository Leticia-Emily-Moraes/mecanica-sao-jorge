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
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  noteText: {
    flex: 1,
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.secondary,
  },
});

export const visual = {
  lockSize: typography.caption.fontSize,
  lockColor: color.text.secondary,
} as const;
