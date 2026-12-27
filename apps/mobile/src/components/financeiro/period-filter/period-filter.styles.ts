import { StyleSheet } from 'react-native';

import { color, iconSize, spacing, typography } from '@/theme/tokens';

export const visual = { errorIconSize: iconSize.button, errorColor: color.text.error } as const;

export const styles = StyleSheet.create({
  container: {
    gap: spacing.s12,
  },
  period: {
    gap: spacing.xs,
  },
  // Sem largura fixa: os dois campos dividem a linha e quebram com fonte ampliada.
  // A margem negativa desfaz a do TextField e deixa só o gap do contêiner.
  fields: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: spacing.s12,
    marginBottom: -spacing.md,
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
  field: {
    flexGrow: 1,
    flexBasis: '40%',
  },
});
