import { StyleSheet } from 'react-native';

import { layout, spacing } from '@/theme/tokens';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
  },
  action: {
    width: '100%',
    maxWidth: layout.stateActionsMaxWidth,
    marginTop: spacing.lg,
  },
});

/** Espaços do frame P2 entre círculo, título e mensagem. */
export const visual = {
  titleGap: spacing.md,
  messageGap: spacing.s10,
} as const;
