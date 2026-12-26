import { StyleSheet } from 'react-native';

import { spacing } from '@/theme/tokens';

export const styles = StyleSheet.create({
  content: {
    paddingVertical: spacing.md,
  },
  column: {
    gap: spacing.s10,
  },
  header: {
    gap: spacing.s10,
    marginBottom: spacing.s10,
  },
  separator: {
    height: spacing.sm,
  },
});
