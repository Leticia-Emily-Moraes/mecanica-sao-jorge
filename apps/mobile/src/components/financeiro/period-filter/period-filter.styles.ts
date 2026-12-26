import { StyleSheet } from 'react-native';

import { spacing } from '@/theme/tokens';

export const styles = StyleSheet.create({
  container: {
    gap: spacing.s12,
  },
  // Sem largura fixa: os dois campos dividem a linha e quebram com fonte ampliada.
  fields: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: spacing.s12,
  },
  field: {
    flexGrow: 1,
    flexBasis: '40%',
  },
});
