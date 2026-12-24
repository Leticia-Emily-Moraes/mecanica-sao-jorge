import { StyleSheet, type ViewStyle } from 'react-native';

import { color, layout, radius, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: color.surface.overlay,
  },
  card: {
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    maxHeight: '100%',
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: color.surface.default,
  },
  content: {
    padding: spacing.md,
    gap: spacing.s10,
  },
  title: {
    fontFamily: typography.stateTitle.fontFamily,
    fontSize: typography.stateTitle.fontSize,
    color: color.text.primary,
  },
});

/** Respiro abaixo do último botão, somado à barra de início. */
export function bottomInset(insets: { readonly bottom: number }): ViewStyle {
  return { paddingBottom: spacing.md + insets.bottom };
}
