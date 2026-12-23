import { Stack } from 'expo-router';
import type { ReactElement } from 'react';

/** Pilha da aba Catálogo. Nos formulários o gesto de voltar fica fora, para não descartar sem perguntar. */
export default function CatalogStackLayout(): ReactElement {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="servicos/novo" options={{ gestureEnabled: false }} />
      <Stack.Screen name="servicos/[servicoId]/editar" options={{ gestureEnabled: false }} />
      <Stack.Screen name="pecas/nova" options={{ gestureEnabled: false }} />
      <Stack.Screen name="pecas/[pecaId]/movimentacao" options={{ gestureEnabled: false }} />
      <Stack.Screen name="pecas/[pecaId]/historico" />
    </Stack>
  );
}
