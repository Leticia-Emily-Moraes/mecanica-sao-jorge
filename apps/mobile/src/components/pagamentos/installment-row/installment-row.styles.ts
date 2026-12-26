import { StyleSheet } from 'react-native';

import { borderWidth, color, radius, size, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  // Um cartão só, desenhado linha a linha para a lista continuar virtualizada.
  card: {
    backgroundColor: color.surface.default,
    borderColor: color.border.divider,
    borderLeftWidth: borderWidth.hairline,
    borderRightWidth: borderWidth.hairline,
    paddingHorizontal: spacing.s14,
  },
  first: {
    borderTopWidth: borderWidth.hairline,
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
  },
  last: {
    borderBottomWidth: borderWidth.hairline,
    borderBottomLeftRadius: radius.sm,
    borderBottomRightRadius: radius.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: size.installmentRow,
    paddingVertical: spacing.s9,
  },
  divider: {
    borderBottomWidth: borderWidth.hairline,
    borderBottomColor: color.border.divider,
  },
  main: {
    flex: 1,
    gap: spacing.s2,
  },
  side: {
    alignItems: 'flex-end',
    gap: spacing.s2,
  },
  client: {
    fontFamily: typography.label.fontFamily,
    fontSize: typography.label.fontSize,
    color: color.text.primary,
  },
  meta: {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.secondary,
  },
  amount: {
    fontFamily: typography.label.fontFamily,
    fontSize: typography.label.fontSize,
    color: color.text.primary,
  },
  overdue: {
    color: color.text.overdue,
  },
  status: {
    fontFamily: typography.statusText.fontFamily,
    fontSize: typography.statusText.fontSize,
    letterSpacing: typography.statusText.letterSpacing,
  },
});

export const statusStyles = StyleSheet.create({
  ATRASADO: { color: color.text.overdue },
  PARCIAL: { color: color.text.partial },
  PENDENTE: { color: color.text.secondary },
});
