import { StyleSheet } from 'react-native';

import { borderWidth, color, radius, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: color.surface.default,
    borderWidth: borderWidth.hairline,
    borderColor: color.border.divider,
    borderRadius: radius.sm,
    padding: spacing.s14,
    gap: spacing.s12,
  },
  // Com fonte ampliada, "Em atraso" desce para baixo do total.
  totals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.s12,
  },
  block: {
    gap: spacing.s3,
  },
  end: {
    flexGrow: 1,
    alignItems: 'flex-end',
  },
  label: {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.secondary,
  },
  amount: {
    fontFamily: typography.amount.fontFamily,
    fontSize: typography.amount.fontSize,
    color: color.text.primary,
  },
  overdue: {
    color: color.text.overdue,
  },
  divider: {
    height: borderWidth.hairline,
    backgroundColor: color.border.divider,
  },
});
