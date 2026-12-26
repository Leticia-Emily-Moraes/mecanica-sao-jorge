import type { ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';

import { color, focusRingWidth, layout, size } from '@/theme/tokens';

/** Medidas da conta que decide entre uma e duas linhas. */
export const visual = {
  maxWidth: layout.tabBarMaxWidth,
  /** Rótulo mais longo em fonte 100% e a borda do anel de foco dos dois lados. */
  widestLabel: layout.tabWidestLabel,
  ringWidth: 2 * focusRingWidth,
} as const;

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
