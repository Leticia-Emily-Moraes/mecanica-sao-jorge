import { randomUUID } from 'expo-crypto';
import { useState } from 'react';

/**
 * Uma chave por formulário aberto: toda tentativa repete a mesma, e a API grava
 * uma vez só. Envio recusado não consome a chave.
 */
export function useIdempotencyKey(): string {
  const [chave] = useState<string>(() => randomUUID());
  return chave;
}
