import { StyleSheet } from 'react-native';

import { color, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.s12,
    paddingTop: spacing.s12,
  },
  count: {
    fontFamily: typography.subtitle.fontFamily,
    fontSize: typography.subtitle.fontSize,
    color: color.text.secondary,
  },
  content: {
    paddingBottom: spacing.md,
  },
  separator: {
    height: spacing.s12,
  },
});
