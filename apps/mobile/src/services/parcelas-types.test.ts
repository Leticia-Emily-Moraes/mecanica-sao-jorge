import { parcelaDaApi } from '@/test-utils/fake-parcelas';

import { isPaginaDeParcelasEmAberto, isResumoDasParcelas } from './parcelas-types';

function pagina(item: unknown): unknown {
  return { itens: [item], pagina: 0, tamanho: 20, totalItens: 1, totalPaginas: 1 };
}

const RESUMO = { totalAReceber: 10, totalEmAtraso: 0, quantidadeEmAberto: 1 };

describe('isPaginaDeParcelasEmAberto', () => {
  it('should accept a page of open installments', () => {
    expect(isPaginaDeParcelasEmAberto(pagina(parcelaDaApi(1)))).toBe(true);
  });

  it.each([
    ['status quitado', { status: 'PAGO' }],
    ['status desconhecido', { status: 'CANCELADA' }],
    ['dia que não existe', { vencimento: '2026-02-31' }],
    ['dia com hora', { vencimento: '2026-11-05T00:00:00Z' }],
    ['saldo em texto', { saldo: '10.00' }],
    ['saldo negativo', { saldo: -1 }],
    ['cliente ausente', { clienteNome: null }],
    ['parcela zero', { numeroParcela: 0 }],
  ])('should reject the page when the item has %s', (_caso, defeito) => {
    expect(isPaginaDeParcelasEmAberto(pagina({ ...parcelaDaApi(1), ...defeito }))).toBe(false);
  });
});

describe('isResumoDasParcelas', () => {
  it('should accept the summary of the API', () => {
    expect(isResumoDasParcelas(RESUMO)).toBe(true);
  });

  it.each([
    ['sem total', { totalAReceber: undefined }],
    ['atraso em texto', { totalEmAtraso: '1' }],
    ['total infinito', { totalAReceber: Infinity }],
    ['quantidade quebrada', { quantidadeEmAberto: 1.5 }],
  ])('should reject the summary when it is %s', (_caso, defeito) => {
    expect(isResumoDasParcelas({ ...RESUMO, ...defeito })).toBe(false);
  });
});
