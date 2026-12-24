import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import {
  ErroDeValidacaoError,
  FalhaDeConexaoError,
  RecursoNaoEncontradoError,
  RegraDeNegocioError,
} from './api-errors';
import { SessaoExpiradaError } from './http-client';
import { criarOrdem, listarOrdens } from './orders-service';

const ITEM = {
  id: 210,
  status: 'ABERTA',
  dataAbertura: '2026-11-01T12:00:00Z',
  previsaoEntrega: '2026-11-11',
  valorTotal: 0,
  cliente: { id: 1, nome: 'Cliente Ficticio' },
  veiculo: { id: 2, placa: 'JQP9C07', modelo: 'Gol' },
};
const PAGINA = { itens: [ITEM], pagina: 0, tamanho: 20, totalItens: 1, totalPaginas: 1 };
const CORPO = {
  clienteId: 1,
  veiculoId: 2,
  descricaoProblema: 'Barulho',
  previsaoEntrega: '2026-12-30',
};
const signal = new AbortController().signal;
let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
});

describe('listarOrdens', () => {
  it('should send only page and size when there is no filter', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, PAGINA));

    await expect(listarOrdens({ page: 0, q: '  ' }, 'tok', signal)).resolves.toEqual(PAGINA);

    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://localhost:8080/api/v1/ordens-servico?page=0&size=20',
    );
  });

  it('should send status and the trimmed and encoded term when filtering', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, PAGINA));

    await listarOrdens({ status: 'EM_ANDAMENTO', q: ' ana & cia ', page: 1 }, 'tok', signal);

    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://localhost:8080/api/v1/ordens-servico' +
        '?status=EM_ANDAMENTO&q=ana%20%26%20cia&page=1&size=20',
    );
  });

  it('should accept the page when an order has no expected date', async () => {
    const pagina = { ...PAGINA, itens: [{ ...ITEM, previsaoEntrega: null }] };
    fetchMock.mockResolvedValue(fakeResponse(200, pagina));

    await expect(listarOrdens({ page: 0 }, 'tok', signal)).resolves.toEqual(pagina);
  });

  it.each([
    ['the status is unknown', { ...ITEM, status: 'OUTRO' }],
    ['the total is text', { ...ITEM, valorTotal: '0.00' }],
    ['the date is not ISO', { ...ITEM, previsaoEntrega: '11/11/2026' }],
    ['the client is missing', { ...ITEM, cliente: undefined }],
  ])('should reject the body when %s', async (_caso, item) => {
    fetchMock.mockResolvedValue(fakeResponse(200, { ...PAGINA, itens: [item] }));

    await expect(listarOrdens({ page: 0 }, 'tok', signal)).rejects.toMatchObject({
      motivo: 'respostaInesperada',
    });
  });

  it('should throw SessaoExpiradaError when the API answers 401', async () => {
    fetchMock.mockResolvedValue(fakeResponse(401));

    await expect(listarOrdens({ page: 0 }, 'tok', signal)).rejects.toBeInstanceOf(
      SessaoExpiradaError,
    );
  });

  it('should throw a connection error when the network fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));

    await expect(listarOrdens({ page: 0 }, 'tok', signal)).rejects.toBeInstanceOf(
      FalhaDeConexaoError,
    );
  });
});

describe('criarOrdem', () => {
  it('should post the body and return the order when the API answers 201', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, { ...ITEM, id: 211 }));

    await expect(criarOrdem(CORPO, 'tok', signal)).resolves.toMatchObject({
      id: 211,
      status: 'ABERTA',
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/v1/ordens-servico');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual(CORPO);
  });

  it.each([400, 409])(
    'should throw a validation error with fields when the API answers %s',
    async (status) => {
      fetchMock.mockResolvedValue(
        fakeResponse(status, { erros: [{ campo: 'previsaoEntrega', chave: null }] }),
      );

      const erro = await criarOrdem(CORPO, 'tok', signal).catch((falha: unknown) => falha);

      expect(erro).toBeInstanceOf(ErroDeValidacaoError);
      expect(erro).toMatchObject({ status, campos: [{ campo: 'previsaoEntrega', chave: null }] });
    },
  );

  it('should keep the API message out of the error message when the API answers 404', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(404, { codigo: 'CLIENTE_NAO_ENCONTRADO', mensagem: 'Cliente não encontrado' }),
    );

    const erro = await criarOrdem(CORPO, 'tok', signal).catch((falha: unknown) => falha);

    expect(erro).toBeInstanceOf(RecursoNaoEncontradoError);
    expect(erro).toMatchObject({
      codigo: 'CLIENTE_NAO_ENCONTRADO',
      mensagemDaApi: 'Cliente não encontrado',
      message: 'Recurso não encontrado.',
    });
  });

  it('should throw a business rule error when the API answers 422', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(422, {
        codigo: 'VEICULO_DE_OUTRO_CLIENTE',
        mensagem: 'Veículo não pertence ao cliente informado',
      }),
    );

    const erro = await criarOrdem(CORPO, 'tok', signal).catch((falha: unknown) => falha);

    expect(erro).toBeInstanceOf(RegraDeNegocioError);
    expect(erro).toMatchObject({
      codigo: 'VEICULO_DE_OUTRO_CLIENTE',
      mensagemDaApi: 'Veículo não pertence ao cliente informado',
    });
  });

  it('should treat a 422 without message as a server failure', async () => {
    fetchMock.mockResolvedValue(fakeResponse(422));

    await expect(criarOrdem(CORPO, 'tok', signal)).rejects.toMatchObject({ motivo: 'servidor' });
  });
});
