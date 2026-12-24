const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Valor em reais no padrão pt-BR (`R$ 455,00`). */
export function formatarMoeda(valor: number): string {
  return BRL.format(valor);
}

function emCentavos(valor: number): number {
  return Math.round(valor * 100);
}

/*
 * Só para as prévias da F28 ("o total passa de X para Y"), em centavos inteiros.
 * O que a OS grava e mostra é sempre o que a API devolve.
 */

/** `valor` × `quantidade`, sem erro de ponto flutuante. */
export function preverProduto(valor: number, quantidade: number): number {
  return (emCentavos(valor) * quantidade) / 100;
}

/** `valor` − `parcela`, sem erro de ponto flutuante. */
export function preverDiferenca(valor: number, parcela: number): number {
  return (emCentavos(valor) - emCentavos(parcela)) / 100;
}
