/** Número da vaga como aparece na tela e é falado: dois dígitos. */
export function numeroDaVaga(numero: number): string {
  return String(numero).padStart(2, '0');
}
