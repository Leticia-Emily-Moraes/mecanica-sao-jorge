import { StyleSheet } from 'react-native';

import { color, minTouchTarget, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  group: {
    gap: spacing.s6,
    marginTop: spacing.s6,
    marginBottom: spacing.s12,
  },
  groupLabel: {
    fontFamily: typography.fieldLabel.fontFamily,
    fontSize: typography.fieldLabel.fontSize,
    color: color.text.primary,
  },
  error: {
    fontFamily: typography.fieldLabel.fontFamily,
    fontSize: typography.fieldLabel.fontSize,
    color: color.text.error,
  },
  balance: {
    fontFamily: typography.rowLabel.fontFamily,
    fontSize: typography.rowLabel.fontSize,
    color: color.text.primary,
  },
  link: {
    minHeight: minTouchTarget,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  linkText: {
    fontFamily: typography.label.fontFamily,
    fontSize: typography.label.fontSize,
    color: color.text.primary,
    textDecorationLine: 'underline',
  },
});
