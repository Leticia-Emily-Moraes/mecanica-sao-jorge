import type { Parcela, ParcelaEmAberto } from '@/services/parcelas-types';

import { fakeResponse } from './fake-response';

/** Dados fictícios de parcelas em aberto, no formato de `GET /parcelas`. */
export function parcelaDaApi(
  id: number,
  parcial: Partial<ParcelaEmAberto> = {},
): ParcelaEmAberto {
  return {
    id,
    ordemServicoId: 100 + id,
    clienteNome: `Marina Exemplo ${id}`,
    numeroParcela: 1,
    totalParcelas: 1,
    vencimento: '2026-11-05',
    valorPrevisto: 350,
    valorPago: 0,
    saldo: 350,
    status: 'PENDENTE',
    ...parcial,
  };
}

/** Responde `/parcelas` e `/parcelas/resumo` a partir de uma lista em memória. */
export function respostaDeParcelas(url: string, parcelas: readonly Parcela[]): Response {
  if (url.endsWith('/parcelas/resumo')) {
    const somar = (itens: readonly Parcela[]): number =>
      itens.reduce((total, parcela) => total + parcela.saldo, 0);
    return fakeResponse(200, {
      totalAReceber: somar(parcelas),
      totalEmAtraso: somar(parcelas.filter((parcela) => parcela.status === 'ATRASADO')),
      quantidadeEmAberto: parcelas.length,
    });
  }
  const pagina = Number(/[?&]page=(\d+)/.exec(url)?.[1] ?? 0);
  return fakeResponse(200, {
    itens: parcelas.slice(pagina * 20, pagina * 20 + 20),
    pagina,
    tamanho: 20,
    totalItens: parcelas.length,
    totalPaginas: Math.ceil(parcelas.length / 20),
  });
}
