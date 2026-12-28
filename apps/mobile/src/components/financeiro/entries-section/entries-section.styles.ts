import { StyleSheet } from 'react-native';

import { color, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  header: {
    gap: spacing.s12,
    paddingBottom: spacing.s12,
  },
  count: {
    fontFamily: typography.subtitle.fontFamily,
    fontSize: typography.subtitle.fontSize,
    color: color.text.secondary,
  },
  free: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingTop: spacing.s12,
    paddingBottom: spacing.md,
  },
  separator: {
    height: spacing.s12,
  },
});
