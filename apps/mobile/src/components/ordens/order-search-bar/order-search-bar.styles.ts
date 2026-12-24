import { StyleSheet } from 'react-native';

import { spacing } from '@/theme/tokens';

export const styles = StyleSheet.create({
  search: {
    paddingTop: spacing.md,
    // Os chips já trazem ~10 de respiro próprio: 4 aqui aproxima o vão do desenho.
    paddingBottom: spacing.xs,
  },
});
