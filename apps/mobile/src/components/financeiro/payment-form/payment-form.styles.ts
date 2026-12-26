import { StyleSheet } from 'react-native';

import { color, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  summary: {
    fontFamily: typography.subtitle.fontFamily,
    fontSize: typography.subtitle.fontSize,
    color: color.text.secondary,
  },
});
