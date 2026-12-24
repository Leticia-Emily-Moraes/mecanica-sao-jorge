import { StyleSheet } from 'react-native';

import { color, typography } from '@/theme/tokens';

export const styles = StyleSheet.create({
  title: {
    fontFamily: typography.orderNumber.fontFamily,
    fontSize: typography.orderNumber.fontSize,
    color: color.text.primary,
  },
});
