import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { FalhaDeConexaoError, RecursoNaoEncontradoError } from './api-errors';
import { criarLancamento, listarLancamentos, obterLancamento } from './financeiro-service';
import { SessaoExpiradaError } from './http-client';

const ITEM = {
  id: 41,
  tipo: 'ENTRADA',
  valor: 40,
  data: '2026-11-18',
  descricao: null,
  pagamentoId: 31,
  ordemServicoId: 205,
};
const PAGINA = { itens: [ITEM], pagina: 0, tamanho: 20, totalItens: 1, totalPaginas: 1 };
const DETALHE = {
  id: 41,
  tipo: 'SAIDA',
  valor: 86.9,
  data: '2026-11-12',
  descricao: 'Compra fictícia',
  origem: null,
};
const signal = new AbortController().signal;
const URL_BASE = 'http://localhost:8080/api/v1';
let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
});

describe('listarLancamentos', () => {
  it('should send only page and size when there is no period', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, PAGINA));

    await expect(listarLancamentos({ page: 0 }, 'tok', signal)).resolves.toEqual(PAGINA);

    expect(fetchMock.mock.calls[0][0]).toBe(`${URL_BASE}/financeiro?page=0&size=20`);
  });

  it('should send both dates of the period', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, PAGINA));

    await listarLancamentos(
      { dataInicio: '2026-11-01', dataFim: '2026-11-30', page: 1 },
      'tok',
      signal,
    );

    expect(fetchMock.mock.calls[0][0]).toBe(
      `${URL_BASE}/financeiro?dataInicio=2026-11-01&dataFim=2026-11-30&page=1&size=20`,
    );
  });

  it('should drop the client data sent by the API', async () => {
    const comCliente = { ...ITEM, clienteId: 3, clienteNome: 'Cliente Fictício' };
    fetchMock.mockResolvedValue(fakeResponse(200, { ...PAGINA, itens: [comCliente] }));

    const pagina = await listarLancamentos({ page: 0 }, 'tok', signal);

    expect(pagina.itens[0]).toEqual(ITEM);
  });

  it.each([
    ['the type is unknown', { ...ITEM, tipo: 'OUTRO' }],
    ['the value is text', { ...ITEM, valor: '40' }],
    ['the date is not ISO', { ...ITEM, data: '18/11/2026' }],
  ])('should reject the body when %s', async (_caso, item) => {
    fetchMock.mockResolvedValue(fakeResponse(200, { ...PAGINA, itens: [item] }));

    await expect(listarLancamentos({ page: 0 }, 'tok', signal)).rejects.toBeInstanceOf(
      FalhaDeConexaoError,
    );
  });

  it('should raise the expired session error on 401', async () => {
    fetchMock.mockResolvedValue(fakeResponse(401));

    await expect(listarLancamentos({ page: 0 }, 'tok', signal)).rejects.toBeInstanceOf(
      SessaoExpiradaError,
    );
  });
});

describe('obterLancamento', () => {
  it('should read a manual entry without origin', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, DETALHE));

    await expect(obterLancamento(41, 'tok', signal)).resolves.toEqual(DETALHE);

    expect(fetchMock.mock.calls[0][0]).toBe(`${URL_BASE}/financeiro/41`);
  });

  it('should raise not found on 404', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(404, { codigo: 'LANCAMENTO_NAO_ENCONTRADO', mensagem: 'x', erros: [] }),
    );

    await expect(obterLancamento(9, 'tok', signal)).rejects.toBeInstanceOf(
      RecursoNaoEncontradoError,
    );
  });

  it('should reject a detail with an incomplete origin', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, { ...DETALHE, origem: { pagamentoId: 1 } }));

    await expect(obterLancamento(41, 'tok', signal)).rejects.toBeInstanceOf(FalhaDeConexaoError);
  });
});

describe('criarLancamento', () => {
  it('should send the idempotency key when one is given', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, { id: 50 }));
    const entrada = { tipo: 'SAIDA', valor: 1, descricao: 'x', data: '2026-01-01' } as const;

    await criarLancamento(entrada, 'tok', new AbortController().signal, 'chave-1');

    expect(fetchMock.mock.calls[0][1].headers).toMatchObject({ 'Idempotency-Key': 'chave-1' });
  });

  const entrada = {
    tipo: 'SAIDA' as const,
    valor: 86.9,
    descricao: 'Compra fictícia',
    data: '2026-11-12',
  };

  it('should post the entry and keep only the new id', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, { ...DETALHE, id: 50 }));

    await expect(criarLancamento(entrada, 'tok', signal)).resolves.toEqual({ id: 50 });

    expect(fetchMock.mock.calls[0][0]).toBe(`${URL_BASE}/financeiro`);
    expect(fetchMock.mock.calls[0][1].method).toBe('POST');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual(entrada);
  });

  it('should treat a response without id as a failure', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, {}));

    await expect(criarLancamento(entrada, 'tok', signal)).rejects.toBeInstanceOf(
      FalhaDeConexaoError,
    );
  });
});
