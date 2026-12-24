import { StyleSheet } from 'react-native';

import { color, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  // Anula a margem do último campo: o vão até a nota é o da folha.
  fields: {
    marginBottom: -spacing.md,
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
