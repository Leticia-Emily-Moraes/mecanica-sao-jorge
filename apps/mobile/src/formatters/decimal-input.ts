/** `60`, `60,5`, `60.50`: até 2 casas. */
const DECIMAL = /^\d+([.,]\d{1,2})?$/;
/** `1.234` e `1.234,50`: ponto de milhar, como se escreve em pt-BR. */
const COM_MILHAR = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/;

/** Número digitado em pt-BR; `null` quando não é um decimal de até 2 casas. */
export function lerDecimal(texto: string): number | null {
  const aparado = texto.trim();
  if (COM_MILHAR.test(aparado)) {
    return Number(aparado.replace(/\./g, '').replace(',', '.'));
  }
  return DECIMAL.test(aparado) ? Number(aparado.replace(',', '.')) : null;
}

/** Maior inteiro aceito pela API (`int` de 32 bits). */
const INTEIRO_MAXIMO = 2147483647;

/** Inteiro sem sinal; `null` para vazio, decimal, negativo ou grande demais. */
export function lerInteiro(texto: string): number | null {
  const aparado = texto.trim();
  if (!/^\d+$/.test(aparado)) {
    return null;
  }
  const numero = Number(aparado);
  return numero <= INTEIRO_MAXIMO ? numero : null;
}

/** Dinheiro da API de volta para o campo, sempre com 2 casas (`30,00`). */
export function escreverValor(valor: number): string {
  return valor.toFixed(2).replace('.', ',');
}

/** Número que veio da API de volta para o campo, com vírgula decimal. */
export function escreverDecimal(valor: number | null): string {
  return valor === null ? '' : String(valor).replace('.', ',');
}
