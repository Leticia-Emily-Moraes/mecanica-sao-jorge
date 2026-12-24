import { Stack } from 'expo-router';
import type { ReactElement } from 'react';

/** Pilha da aba OS: lista e nova OS. O cabeçalho é o `ScreenHeader` de cada tela. */
export default function OrdensLayout(): ReactElement {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="nova" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
