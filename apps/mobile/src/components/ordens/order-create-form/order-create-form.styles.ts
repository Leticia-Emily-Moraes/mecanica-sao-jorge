import { StyleSheet } from 'react-native';

import { spacing } from '@/theme/tokens';

export const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  // Cresce até a altura da tela para as ações ficarem na base (F28, N1).
  form: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  actions: {
    gap: spacing.sm,
  },
});
