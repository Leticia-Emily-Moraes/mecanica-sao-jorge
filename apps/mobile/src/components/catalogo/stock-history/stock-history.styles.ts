import { StyleSheet } from 'react-native';

import { spacing } from '@/theme/tokens';

export const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: spacing.s10,
    gap: spacing.s12,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: spacing.md,
  },
  separator: {
    height: spacing.s12,
  },
});
