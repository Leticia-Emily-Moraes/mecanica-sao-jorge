import { StyleSheet } from 'react-native';

import {
  borderWidth,
  color,
  iconSize,
  minTouchTarget,
  radius,
  size,
  spacing,
  typography,
} from '@/theme/tokens';

/** O botão mede só o ícone: o `hitSlop` completa os dois lados até `minTouchTarget`. */
const DISMISS_SLOP_SIDE = (minTouchTarget - iconSize.appBar) / 2;

export const DISMISS_SLOP = {
  top: DISMISS_SLOP_SIDE,
  bottom: DISMISS_SLOP_SIDE,
  left: DISMISS_SLOP_SIDE,
  right: DISMISS_SLOP_SIDE,
};

export const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s12,
    minHeight: size.notice,
    paddingHorizontal: spacing.s14,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  message: {
    flex: 1,
    fontFamily: typography.label.fontFamily,
    fontSize: typography.label.fontSize,
    color: color.text.onBrand,
  },
  messageOutline: {
    color: color.text.primary,
  },
  dismiss: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export const toneStyle = StyleSheet.create({
  success: {
    backgroundColor: color.feedback.success,
  },
  successOutline: {
    backgroundColor: color.surface.default,
    borderWidth: borderWidth.hairline,
    borderColor: color.feedback.success,
  },
  warningOutline: {
    backgroundColor: color.surface.default,
    borderWidth: borderWidth.hairline,
    borderColor: color.feedback.warning,
  },
});

export const visual = {
  iconSize: iconSize.appBar,
  byTone: {
    success: { icon: 'checkmark-circle-outline', iconColor: color.text.onBrand },
    successOutline: { icon: 'checkmark-circle-outline', iconColor: color.feedback.success },
    warningOutline: { icon: 'warning-outline', iconColor: color.feedback.warning },
  },
} as const;
