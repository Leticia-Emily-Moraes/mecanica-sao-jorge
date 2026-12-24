import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { buscarClientesParaOs, listarVeiculosParaOs } from './order-options-service';

const signal = new AbortController().signal;
let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
});

describe('buscarClientesParaOs', () => {
  it('should keep only id and name when the API returns contact data', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(200, {
        itens: [{ id: 1, nome: 'Cliente Ficticio', telefone: '11900000001', email: 'a@b.test' }],
        pagina: 0,
        tamanho: 20,
        totalItens: 1,
        totalPaginas: 1,
      }),
    );

    const pagina = await buscarClientesParaOs({ q: 'fic', page: 0 }, 'tok', signal);

    expect(pagina.itens).toStrictEqual([{ id: 1, nome: 'Cliente Ficticio' }]);
  });
});

describe('listarVeiculosParaOs', () => {
  it('should list the vehicles of the chosen client with id, plate and model', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(200, [{ id: 2, placa: 'JQP9C07', marca: 'VW', modelo: 'Gol' }]),
    );

    await expect(listarVeiculosParaOs(7, 'tok', signal)).resolves.toStrictEqual([
      { id: 2, placa: 'JQP9C07', modelo: 'Gol' },
    ]);
    expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:8080/api/v1/clientes/7/veiculos');
  });
});
