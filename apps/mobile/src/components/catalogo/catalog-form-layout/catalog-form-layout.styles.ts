import { StyleSheet, type ViewStyle } from 'react-native';

import { spacing } from '@/theme/tokens';

export const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingTop: spacing.md,
  },
  footer: {
    paddingTop: spacing.s12,
    gap: spacing.s10,
  },
});

/** 16 de respiro acima da área segura de baixo. */
export function bottomPadding(bottom: number): ViewStyle {
  return { paddingBottom: spacing.md + bottom };
}
