import { StyleSheet } from 'react-native';

import { color, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  section: {
    flex: 1,
    paddingTop: spacing.s10,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingVertical: spacing.s10,
  },
  separator: {
    height: spacing.s10,
  },
  footer: {
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  footerText: {
    fontFamily: typography.label.fontFamily,
    fontSize: typography.label.fontSize,
    color: color.text.secondary,
    textAlign: 'center',
  },
  newAction: {
    paddingVertical: spacing.s12,
  },
});

export const visual = {
  spinner: color.text.primary,
} as const;
