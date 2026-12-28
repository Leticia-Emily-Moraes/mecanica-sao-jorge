import { StyleSheet } from 'react-native';

import {
  borderWidth,
  color,
  focusRingOffset,
  focusRingRadius,
  focusRingWidth,
  minTouchTarget,
  radius,
  size,
  spacing,
  typography,
} from '@/theme/tokens';

const FIELD_PADDING = spacing.s14;

/** Completa a área de toque até `minTouchTarget` sem mudar a altura visível de 46 (ADR-014, regra 15). */
export const TOUCH_SLOP = {
  top: (minTouchTarget - size.field) / 2,
  bottom: (minTouchTarget - size.field) / 2,
};

export const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  flush: {
    marginBottom: 0,
  },
  // A margem negativa devolve o espaço do anel: o campo não muda de lugar.
  ring: {
    margin: -(focusRingWidth + focusRingOffset),
    borderRadius: focusRingRadius,
  },
  label: {
    fontFamily: typography.fieldLabel.fontFamily,
    fontSize: typography.fieldLabel.fontSize,
    color: color.text.secondary,
    marginBottom: spacing.s6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    // Mínima, não fixa: com a fonte ampliada o texto não é cortado.
    minHeight: size.field,
    borderRadius: radius.sm,
    backgroundColor: color.surface.default,
  },
  // 1 px em repouso, 2 px com foco ou erro: o padding compensa a diferença
  // de borda e o conteúdo não se mexe.
  inputRowIdle: {
    borderWidth: borderWidth.hairline,
    borderColor: color.border.default,
    paddingHorizontal: FIELD_PADDING + borderWidth.field - borderWidth.hairline,
  },
  inputRowHighlighted: {
    borderWidth: borderWidth.field,
    borderColor: color.border.focusField,
    paddingHorizontal: FIELD_PADDING,
  },
  inputRowMultiline: {
    minHeight: size.textArea,
    alignItems: 'flex-start',
  },
  inputRowDisabled: {
    backgroundColor: color.surface.skeleton,
  },
  inputMultiline: {
    textAlignVertical: 'top',
    paddingTop: spacing.s10,
  },
  helper: {
    marginTop: spacing.xs,
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: color.text.secondary,
  },
  input: {
    flex: 1,
    alignSelf: 'stretch',
    fontFamily: typography.input.fontFamily,
    fontSize: typography.input.fontSize,
    color: color.text.primary,
  },
  prefix: {
    marginRight: spacing.xs,
    fontFamily: typography.input.fontFamily,
    fontSize: typography.input.fontSize,
    color: color.text.primary,
  },
  inputRowTinted: {
    backgroundColor: color.surface.errorTint,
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
  placeholder: color.text.placeholder,
  placeholderError: color.text.placeholderError,
  error: color.text.error,
  errorIconSize: typography.badge.fontSize,
} as const;
