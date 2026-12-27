import { StyleSheet } from 'react-native';

import { color, radius, size, spacing, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  summary: {
    gap: spacing.s10,
  },
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    fontFamily: typography.title.fontFamily,
    fontSize: typography.title.fontSize,
    color: color.text.primary,
  },
  indicator: {
    backgroundColor: color.surface.neutral,
    borderRadius: radius.pill,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.s10,
  },
  indicatorText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: typography.badge.fontSize,
    color: color.text.primary,
  },
  bar: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  segment: {
    flex: 1,
    height: size.occupancyBar,
    borderRadius: radius.xs,
  },
  occupied: {
    backgroundColor: color.text.primary,
  },
  free: {
    backgroundColor: color.border.default,
  },
});
