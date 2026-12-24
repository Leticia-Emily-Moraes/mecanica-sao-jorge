import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { FalhaDeConexaoError } from './api-errors';
import { aplicarDesconto } from './order-discount-service';

const ORDEM = {
  id: 207,
  status: 'EM_ANDAMENTO',
  dataAbertura: '2026-12-20T13:00:00Z',
  previsaoEntrega: null,
  descricaoProblema: 'Ruido ficticio',
  cliente: { id: 1, nome: 'Cliente Ficticio' },
  veiculo: { id: 2, placa: 'ABC1D23', marca: 'VW', modelo: 'Gol' },
  itensServico: [],
  itensPecas: [],
  subtotalServicos: 500,
  subtotalPecas: 0,
  desconto: 50,
  valorTotal: 450,
};

describe('aplicarDesconto', () => {
  const sinal = new AbortController().signal;

  it('should send the discount and return the API totals when accepted', async () => {
    const fetchMock = mockFetch();
    fetchMock.mockResolvedValue(fakeResponse(200, ORDEM));

    await expect(aplicarDesconto(207, 50, 'token', sinal)).resolves.toEqual(ORDEM);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/ordens-servico\/207\/desconto$/);
    expect(init.method).toBe('PATCH');
    expect(init.body).toBe('{"desconto":50}');
  });

  it('should fail when the response is outside the contract', async () => {
    mockFetch().mockResolvedValue(fakeResponse(200, { id: 207 }));

    await expect(aplicarDesconto(207, 50, 'token', sinal)).rejects.toBeInstanceOf(
      FalhaDeConexaoError,
    );
  });
});
