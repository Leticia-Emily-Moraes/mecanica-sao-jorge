import type { ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';

import { color, layout, size } from '@/theme/tokens';

export const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: color.surface.brand,
    alignItems: 'center',
  },
  // 62 é o mínimo (frame `277:5053`): com fonte ampliada a barra cresce. Os filhos
  // das células usam `flexGrow`, senão o Yoga não mede o conteúdo e corta a barra.
  bar: {
    flexDirection: 'row',
    minHeight: size.tabBar,
    width: '100%',
    maxWidth: layout.tabBarMaxWidth,
  },
  barWrapped: {
    flexWrap: 'wrap',
  },
});

export function bottomInset(bottom: number): ViewStyle {
  return { paddingBottom: bottom };
}
