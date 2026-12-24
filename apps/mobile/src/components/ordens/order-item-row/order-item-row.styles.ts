import { StyleSheet } from 'react-native';

import { borderWidth, color, radius, size, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: size.orderItem,
    paddingVertical: spacing.s10,
    paddingHorizontal: spacing.s12,
    borderWidth: borderWidth.hairline,
    borderColor: color.border.divider,
    borderRadius: radius.sm,
    backgroundColor: color.surface.default,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  texts: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    fontFamily: typography.rowValue.fontFamily,
    fontSize: typography.rowValue.fontSize,
    color: color.text.primary,
  },
  calc: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  support: {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.secondary,
  },
  total: {
    fontFamily: typography.label.fontFamily,
    fontSize: typography.label.fontSize,
    color: color.text.primary,
  },
});

export const visual = {
  lockSize: typography.caption.fontSize,
  lockColor: color.text.secondary,
} as const;
