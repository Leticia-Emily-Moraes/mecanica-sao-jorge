import { StyleSheet } from 'react-native';

import { color, focusRingRadius, iconSize, minTouchTarget, opacity } from '@/theme/tokens';

export const styles = StyleSheet.create({
  ringWrapper: {
    borderRadius: focusRingRadius,
  },
  button: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: opacity.disabled,
  },
});

export const visual = {
  iconSize: iconSize.tab,
  iconColor: color.text.secondary,
  dangerColor: color.text.errorOnBanner,
} as const;
