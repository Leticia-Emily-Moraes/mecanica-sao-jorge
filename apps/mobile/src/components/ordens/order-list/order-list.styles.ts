import { StyleSheet } from 'react-native';

import { spacing } from '@/theme/tokens';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  separator: {
    height: spacing.s12,
  },
  footer: {
    gap: spacing.sm,
    paddingTop: spacing.s12,
  },
  action: {
    paddingVertical: spacing.md,
  },
});
