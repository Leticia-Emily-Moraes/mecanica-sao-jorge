import { StyleSheet } from 'react-native';

import { spacing } from '@/theme/tokens';

export const styles = StyleSheet.create({
  content: {
    paddingVertical: spacing.md,
  },
  header: {
    gap: spacing.lg,
    marginBottom: spacing.s10,
  },
});
