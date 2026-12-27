import { StyleSheet } from 'react-native';

import { color, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  body: {
    flex: 1,
    paddingTop: spacing.md,
  },
  step: {
    flex: 1,
    gap: spacing.s12,
  },
  instruction: {
    fontFamily: typography.rowLabel.fontFamily,
    fontSize: typography.rowLabel.fontSize,
    color: color.text.secondary,
  },
  emptyTitle: {
    fontFamily: typography.stateTitle.fontFamily,
    fontSize: typography.stateTitle.fontSize,
    color: color.text.primary,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: spacing.sm,
  },
  separator: {
    height: spacing.sm,
  },
  footnote: {
    marginTop: spacing.s12,
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.secondary,
    textAlign: 'center',
  },
});
