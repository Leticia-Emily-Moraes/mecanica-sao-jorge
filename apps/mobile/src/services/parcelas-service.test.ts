import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { respostaDeParcelas } from '@/test-utils/fake-parcelas';

import { listarParcelasEmAberto, obterResumoDasParcelas } from './parcelas-service';

describe('parcelasService', () => {
  const sinal = new AbortController().signal;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = mockFetch();
    fetchMock.mockImplementation((url: string) => respostaDeParcelas(url, []));
  });

  it('should ask for a page of 20 open installments when no status is wanted', async () => {
    await listarParcelasEmAberto(2, 'token-de-teste', sinal);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/api\/v1\/parcelas\?page=2&size=20$/);
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer token-de-teste');
  });

  it('should read the summary from its own route when asked', async () => {
    await expect(obterResumoDasParcelas('token-de-teste', sinal)).resolves.toEqual({
      totalAReceber: 0,
      totalEmAtraso: 0,
      quantidadeEmAberto: 0,
    });
    expect(fetchMock.mock.calls[0]?.[0]).toMatch(/\/api\/v1\/parcelas\/resumo$/);
  });

  it('should fail instead of guessing when the summary has another shape', async () => {
    fetchMock.mockImplementation(() => fakeResponse(200, { total: 10 }));

    await expect(obterResumoDasParcelas('token-de-teste', sinal)).rejects.toThrow();
  });
});
