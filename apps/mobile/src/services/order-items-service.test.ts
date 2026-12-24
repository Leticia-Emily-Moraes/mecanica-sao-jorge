import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { FalhaDeConexaoError, ErroDeValidacaoError } from './api-errors';
import { adicionarItem, buscarServicosParaOs, removerItem } from './order-items-service';

const sinal = new AbortController().signal;

describe('order-items-service', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = mockFetch();
  });

  it('should ask only for active services and keep the labour price', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(200, {
        itens: [
          { id: 5, nome: 'Freios', valorPadraoMaoObra: 90, tempoEstimadoHoras: 1, ativo: true },
        ],
        pagina: 0,
        tamanho: 20,
        totalItens: 1,
        totalPaginas: 1,
      }),
    );

    const pagina = await buscarServicosParaOs({ q: '', page: 0 }, 't', sinal);

    expect(fetchMock.mock.calls[0]?.[0]).toContain('ativo=true');
    expect(pagina.itens).toEqual([{ id: 5, nome: 'Freios', valor: 90 }]);
  });

  it('should accept a removal answered with no body', async () => {
    fetchMock.mockResolvedValue(fakeResponse(204));

    await expect(removerItem(207, { tipo: 'peca', id: 21 }, 't', sinal)).resolves.toBeUndefined();

    expect(fetchMock.mock.calls[0]?.[0]).toContain('/ordens-servico/207/itens-pecas/21');
  });

  it('should keep the business code of a conflict', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(409, { codigo: 'OS_STATUS_NAO_EDITAVEL', mensagem: 'x', erros: [] }),
    );

    const erro = adicionarItem(207, { tipo: 'servico', catalogoId: 5, quantidade: 1 }, 't', sinal);

    await expect(erro).rejects.toBeInstanceOf(ErroDeValidacaoError);
    await expect(erro).rejects.toMatchObject({ codigo: 'OS_STATUS_NAO_EDITAVEL', status: 409 });
  });

  it('should fail when the order in the response is out of contract', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, { id: 207 }));

    await expect(
      adicionarItem(207, { tipo: 'peca', catalogoId: 8, quantidade: 1 }, 't', sinal),
    ).rejects.toBeInstanceOf(FalhaDeConexaoError);
  });
});
