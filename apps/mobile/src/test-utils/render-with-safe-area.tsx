import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const METRICAS = {
  frame: { x: 0, y: 0, width: 360, height: 740 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

export function renderWithSafeArea(tela: ReactElement): ReturnType<typeof render> {
  return render(<SafeAreaProvider initialMetrics={METRICAS}>{tela}</SafeAreaProvider>);
}
