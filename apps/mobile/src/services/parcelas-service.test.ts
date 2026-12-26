import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import {
  ErroDeValidacaoError,
  FalhaDeConexaoError,
  RecursoNaoEncontradoError,
  RegraDeNegocioError,
} from './api-errors';
import { SessaoExpiradaError } from './http-client';
import { listarParcelas, registrarPagamento } from './parcelas-service';

const PARCELA = {
  id: 7,
  ordemServicoId: 212,
  clienteNome: 'Cliente Ficticio',
  numeroParcela: 2,
  totalParcelas: 3,
  vencimento: '2026-11-20',
  valorPrevisto: 100,
  valorPago: 0,
  saldo: 100,
  status: 'ATRASADO',
};
const PAGINA = { itens: [PARCELA], pagina: 0, tamanho: 20, totalItens: 1, totalPaginas: 1 };
const ENTRADA = { valor: 40, formaPagamento: 'PIX', data: '2026-11-18' } as const;
const signal = new AbortController().signal;
const URL_BASE = 'http://localhost:8080/api/v1';
let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
});

describe('listarParcelas', () => {
  it('should send only page and size when there is no status', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, PAGINA));

    await expect(listarParcelas({ page: 0 }, 'tok', signal)).resolves.toEqual(PAGINA);

    expect(fetchMock.mock.calls[0][0]).toBe(`${URL_BASE}/parcelas?page=0&size=20`);
  });

  it('should send the status when filtering', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, PAGINA));

    await listarParcelas({ status: 'ATRASADO', page: 1 }, 'tok', signal);

    expect(fetchMock.mock.calls[0][0]).toBe(`${URL_BASE}/parcelas?status=ATRASADO&page=1&size=20`);
  });

  it.each([
    ['the status is unknown', { ...PARCELA, status: 'OUTRO' }],
    ['the expected value is text', { ...PARCELA, valorPrevisto: '100' }],
    ['the due date is not ISO', { ...PARCELA, vencimento: '20/11/2026' }],
  ])('should reject the body when %s', async (_caso, item) => {
    fetchMock.mockResolvedValue(fakeResponse(200, { ...PAGINA, itens: [item] }));

    await expect(listarParcelas({ page: 0 }, 'tok', signal)).rejects.toMatchObject({
      motivo: 'respostaInesperada',
    });
  });

  it('should throw SessaoExpiradaError when the API answers 401', async () => {
    fetchMock.mockResolvedValue(fakeResponse(401));

    await expect(listarParcelas({ page: 0 }, 'tok', signal)).rejects.toBeInstanceOf(
      SessaoExpiradaError,
    );
  });

  it('should throw a connection error when the network fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));

    await expect(listarParcelas({ page: 0 }, 'tok', signal)).rejects.toBeInstanceOf(
      FalhaDeConexaoError,
    );
  });
});

describe('registrarPagamento', () => {
  it('should post the body when the API answers 201', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, { id: 3, lancamentoId: 9 }));

    await expect(registrarPagamento(7, ENTRADA, 'tok', signal)).resolves.toMatchObject({ id: 3 });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${URL_BASE}/parcelas/7/pagamentos`);
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual(ENTRADA);
  });

  it.each([
    [404, { codigo: 'PARCELA_NAO_ENCONTRADA', mensagem: 'x' }, RecursoNaoEncontradoError],
    [422, { codigo: 'PAGAMENTO_EXCEDE_SALDO', mensagem: 'x' }, RegraDeNegocioError],
    [409, { codigo: 'GRAVACAO_SIMULTANEA', mensagem: 'x', erros: [] }, ErroDeValidacaoError],
  ])('should throw a typed error when the API answers %s', async (status, corpo, tipo) => {
    fetchMock.mockResolvedValue(fakeResponse(status, corpo));

    const erro = await registrarPagamento(7, ENTRADA, 'tok', signal).catch(
      (falha: unknown) => falha,
    );

    expect(erro).toBeInstanceOf(tipo);
    expect(erro).toMatchObject({ codigo: corpo.codigo });
  });
});
