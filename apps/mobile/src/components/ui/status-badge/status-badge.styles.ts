import { StyleSheet } from 'react-native';

import { borderWidth, color, radius, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.s10,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
  },
  label: {
    fontFamily: typography.badge.fontFamily,
    fontSize: typography.badge.fontSize,
  },
  labelFilled: {
    color: color.text.onBrand,
  },
  labelNeutral: {
    color: color.text.primary,
  },
  labelLowStock: {
    color: color.text.error,
  },
  labelActive: {
    color: color.feedback.success,
  },
});

export const toneStyle = StyleSheet.create({
  osOpen: {
    backgroundColor: color.status.open,
    borderColor: color.status.open,
  },
  osAnalysis: {
    backgroundColor: color.status.analysis,
    borderColor: color.status.analysis,
  },
  osWaitingPart: {
    backgroundColor: color.status.waitingPart,
    borderColor: color.status.waitingPart,
  },
  osFinished: {
    backgroundColor: color.status.finished,
    borderColor: color.status.finished,
  },
  osCanceled: {
    backgroundColor: color.status.canceled,
    borderColor: color.status.canceled,
  },
  inProgress: {
    backgroundColor: color.status.inProgress,
    borderColor: color.status.inProgress,
  },
  success: {
    backgroundColor: color.feedback.success,
    borderColor: color.feedback.success,
  },
  neutral: {
    backgroundColor: color.surface.default,
    borderColor: color.border.default,
  },
  /** Situação da vaga (F53): contorno na cor do fundo, para não aparecer. */
  filled: {
    backgroundColor: color.surface.neutral,
    borderColor: color.surface.neutral,
    paddingHorizontal: spacing.sm,
  },
  lowStock: {
    backgroundColor: color.surface.default,
    borderColor: color.border.error,
  },
  active: {
    backgroundColor: color.surface.default,
    borderColor: color.feedback.success,
  },
  inactive: {
    backgroundColor: color.surface.neutral,
    borderColor: color.text.primary,
  },
  parcelOverdue: {
    backgroundColor: color.status.overdue,
    borderColor: color.status.overdue,
  },
  parcelPartial: {
    backgroundColor: color.status.partial,
    borderColor: color.status.partial,
  },
  parcelPending: {
    backgroundColor: color.status.pending,
    borderColor: color.status.pending,
  },
  parcelPaid: {
    backgroundColor: color.status.paid,
    borderColor: color.status.paid,
  },
});

export const labelStyleByTone = {
  osOpen: styles.labelFilled,
  osAnalysis: styles.labelFilled,
  osWaitingPart: styles.labelFilled,
  osFinished: styles.labelFilled,
  osCanceled: styles.labelFilled,
  inProgress: styles.labelFilled,
  success: styles.labelFilled,
  neutral: styles.labelNeutral,
  filled: styles.labelNeutral,
  lowStock: styles.labelLowStock,
  active: styles.labelActive,
  inactive: styles.labelNeutral,
  parcelOverdue: styles.labelFilled,
  parcelPartial: styles.labelFilled,
  parcelPending: styles.labelFilled,
  parcelPaid: styles.labelFilled,
} as const;

type ToneIcon = {
  readonly name:
    'warning-outline' | 'pause' | 'contrast-outline' | 'time-outline' | 'checkmark-outline';
  readonly color: string;
};

export const iconByTone: Partial<Record<keyof typeof labelStyleByTone, ToneIcon>> = {
  lowStock: { name: 'warning-outline', color: color.text.error },
  inactive: { name: 'pause', color: color.text.primary },
  parcelOverdue: { name: 'warning-outline', color: color.text.onBrand },
  parcelPartial: { name: 'contrast-outline', color: color.text.onBrand },
  parcelPending: { name: 'time-outline', color: color.text.onBrand },
  parcelPaid: { name: 'checkmark-outline', color: color.text.onBrand },
};

export const visual = { iconSize: typography.badge.fontSize } as const;
