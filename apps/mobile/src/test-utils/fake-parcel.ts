import type { Parcela } from '@/services/parcelas-types';

/** Parcela fictícia: nenhum dado de cliente real. */
export function fakeParcel(mudancas: Partial<Parcela> = {}): Parcela {
  return {
    id: 7,
    ordemServicoId: 12,
    clienteNome: 'Cliente Fictício',
    numeroParcela: 2,
    totalParcelas: 3,
    vencimento: '2026-11-10',
    valorPrevisto: 150,
    valorPago: 50,
    saldo: 100,
    status: 'ATRASADO',
    ...mudancas,
  };
}

export function fakePageOfParcels(itens: readonly Parcela[]): unknown {
  return {
    itens,
    pagina: 0,
    tamanho: 20,
    totalItens: itens.length,
    totalPaginas: itens.length === 0 ? 0 : 1,
  };
}
