import { StyleSheet } from 'react-native';

import { color, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  number: {
    fontFamily: typography.orderNumber.fontFamily,
    fontSize: typography.orderNumber.fontSize,
    color: color.text.primary,
  },
  client: {
    fontFamily: typography.orderClient.fontFamily,
    fontSize: typography.orderClient.fontSize,
    color: color.text.primary,
  },
  // Com fonte ampliada o total desce para a linha de baixo em vez de espremer o veículo.
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  support: {
    flexShrink: 1,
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
