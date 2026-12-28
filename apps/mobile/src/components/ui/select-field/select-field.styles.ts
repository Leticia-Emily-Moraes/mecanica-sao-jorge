import { StyleSheet } from 'react-native';

import {
  borderWidth,
  color,
  iconSize,
  minTouchTarget,
  radius,
  spacing,
  typography,
} from '@/theme/tokens';

export const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    fontFamily: typography.fieldLabel.fontFamily,
    fontSize: typography.fieldLabel.fontSize,
    color: color.text.secondary,
    marginBottom: spacing.s6,
  },
  box: {
    minHeight: minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: color.surface.default,
  },
  // Mesma compensação do `TextField`: 1 px em repouso, 2 px com foco ou erro.
  boxIdle: {
    borderWidth: borderWidth.hairline,
    borderColor: color.border.default,
    paddingHorizontal: spacing.s14 + borderWidth.field - borderWidth.hairline,
  },
  boxHighlighted: {
    borderWidth: borderWidth.field,
    borderColor: color.border.focusField,
    paddingHorizontal: spacing.s14,
  },
  boxDisabled: {
    backgroundColor: color.surface.skeleton,
  },
  boxError: {
    backgroundColor: color.surface.errorTint,
  },
  value: {
    flex: 1,
    fontFamily: typography.input.fontFamily,
    fontSize: typography.input.fontSize,
    color: color.text.primary,
  },
  placeholder: {
    color: color.text.placeholder,
  },
  placeholderError: {
    color: color.text.placeholderError,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  error: {
    flexShrink: 1,
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.error,
  },
});

export const visual = {
  iconSize: iconSize.chevron,
  iconColor: color.text.secondary,
  error: color.text.error,
  errorIconSize: typography.badge.fontSize,
} as const;
