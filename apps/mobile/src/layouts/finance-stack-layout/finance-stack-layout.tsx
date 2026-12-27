import { Stack } from 'expo-router';
import { type ReactElement, useEffect } from 'react';

import { esquecerParcelaSelecionada } from '@/navigation/selected-parcel';

/**
 * Pilha da aba Financeiro. O formulário desliga o gesto de arrastar para voltar
 * (mesma regra das outras pilhas, ADR-029). Sair da aba ou perder a sessão
 * desmonta a pilha e apaga a parcela guardada em memória.
 */
export default function FinanceiroLayout(): ReactElement {
  useEffect(() => esquecerParcelaSelecionada, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="parcelas/[parcelaId]/pagamento" options={{ gestureEnabled: false }} />
      <Stack.Screen name="lancamentos/novo" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
