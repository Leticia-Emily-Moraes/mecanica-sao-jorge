import { StyleSheet } from 'react-native';

import { color, size, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  footer: {
    minHeight: size.listFooter,
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.s10,
  },
  text: {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.secondary,
    textAlign: 'center',
  },
});
