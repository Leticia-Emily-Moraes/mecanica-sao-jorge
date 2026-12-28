import type { Lancamento, LancamentoDetalhe } from '@/services/financeiro-types';

/** Lançamento fictício de entrada por pagamento: nenhum dado de cliente real. */
export function fakeEntry(mudancas: Partial<Lancamento> = {}): Lancamento {
  return {
    id: 31,
    tipo: 'ENTRADA',
    valor: 100,
    data: '2026-11-10',
    descricao: 'Pagamento fictício',
    pagamentoId: 5,
    ordemServicoId: 12,
    ...mudancas,
  };
}

export function fakeEntryDetail(mudancas: Partial<LancamentoDetalhe> = {}): LancamentoDetalhe {
  return {
    id: 31,
    tipo: 'ENTRADA',
    valor: 100,
    data: '2026-11-10',
    descricao: 'Pagamento fictício',
    origem: { pagamentoId: 5, ordemServicoId: 12, parcela: { numero: 1, total: 3 } },
    ...mudancas,
  };
}

export function fakePageOfEntries(itens: readonly Lancamento[]): unknown {
  return {
    itens,
    pagina: 0,
    tamanho: 20,
    totalItens: itens.length,
    totalPaginas: itens.length === 0 ? 0 : 1,
  };
}
