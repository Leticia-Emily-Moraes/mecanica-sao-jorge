import { StyleSheet, type ViewStyle } from 'react-native';

import { spacing } from '@/theme/tokens';

export const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.s12,
  },
  footer: {
    paddingTop: spacing.s12,
    gap: spacing.sm,
  },
});

/** 20 de respiro acima da área segura de baixo. */
export function bottomPadding(bottom: number): ViewStyle {
  return { paddingBottom: spacing.s20 + bottom };
}
