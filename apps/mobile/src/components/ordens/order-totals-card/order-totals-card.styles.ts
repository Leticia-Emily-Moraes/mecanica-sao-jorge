import { StyleSheet } from 'react-native';

import { borderWidth, color, radius, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  card: {
    gap: spacing.s6,
    padding: spacing.s12,
    borderWidth: borderWidth.hairline,
    borderColor: color.border.divider,
    borderRadius: radius.sm,
    backgroundColor: color.surface.default,
  },
  line: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  editable: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  label: {
    fontFamily: typography.rowLabel.fontFamily,
    fontSize: typography.rowLabel.fontSize,
    color: color.text.secondary,
  },
  value: {
    fontFamily: typography.rowValue.fontFamily,
    fontSize: typography.rowValue.fontSize,
    color: color.text.primary,
  },
  strong: {
    fontFamily: typography.stateTitle.fontFamily,
    fontSize: typography.stateTitle.fontSize,
    color: color.text.primary,
  },
  divider: {
    height: borderWidth.hairline,
    backgroundColor: color.border.divider,
  },
});
