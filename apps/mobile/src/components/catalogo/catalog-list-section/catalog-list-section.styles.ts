import { StyleSheet } from 'react-native';

import { spacing } from '@/theme/tokens';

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
  newAction: {
    paddingVertical: spacing.s12,
  },
});
