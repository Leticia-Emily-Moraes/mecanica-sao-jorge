/** Número da OS como o F28 escreve: quatro casas (`0210`). */
export function formatarNumeroDaOs(id: number): string {
  return String(id).padStart(4, '0');
}
