import { StyleSheet } from 'react-native';

import { borderWidth, color, minTouchTarget, opacity, radius, spacing } from '@/theme/tokens';

export const styles = StyleSheet.create({
  card: {
    borderWidth: borderWidth.hairline,
    borderColor: color.border.divider,
    borderRadius: radius.md,
    backgroundColor: color.surface.default,
  },
  muted: {
    borderStyle: 'dashed',
    borderColor: color.border.default,
    backgroundColor: color.surface.neutral,
  },
  body: {
    minHeight: minTouchTarget,
    padding: spacing.s14,
    gap: spacing.s6,
  },
  pressed: {
    opacity: opacity.pressed,
  },
  footer: {
    paddingHorizontal: spacing.s14,
    paddingBottom: spacing.s14,
  },
});
