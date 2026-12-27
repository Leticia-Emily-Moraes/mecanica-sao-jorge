import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { FalhaDeConexaoError, type ErroDeApi } from './api-errors';
import { classificarRecusa, liberarVaga, listarVagas, ocuparVaga } from './garage-service';

const SINAL = new AbortController().signal;
const LIVRE = { id: 2, numero: 2, veiculo: null, ocupadaDesde: null };
const OCUPADA = {
  id: 1,
  numero: 1,
  veiculo: { id: 12, modelo: 'Uno', placa: 'ABC1D23' },
  ocupadaDesde: '2026-12-25T12:30:00.123456Z',
};

async function capturar(promessa: Promise<unknown>): Promise<unknown> {
  return promessa.then(
    () => null,
    (erro: unknown) => erro,
  );
}

describe('garage-service', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = mockFetch();
  });

  it('should list the slots by number with the session token', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, [LIVRE, OCUPADA]));

    const vagas = await listarVagas('token-ficticio', SINAL);

    expect(vagas).toEqual([OCUPADA, LIVRE]);
    expect(fetchMock.mock.calls[0]?.[0]).toMatch(/\/vagas$/);
    expect(fetchMock.mock.calls[0]?.[1].headers).toEqual({
      Authorization: 'Bearer token-ficticio',
    });
  });

  it('should keep the list when an occupied slot has no valid entry date', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, [{ ...OCUPADA, ocupadaDesde: 42 }, LIVRE]));

    const vagas = await listarVagas('t', SINAL);

    expect(vagas[0]?.ocupadaDesde).toBeNull();
    expect(vagas).toHaveLength(2);
  });

  it('should drop fields outside the contract when the API sends extra data', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(200, [{ ...OCUPADA, veiculo: { ...OCUPADA.veiculo, clienteNome: 'Fulano' } }]),
    );

    const vagas = await listarVagas('t', SINAL);

    expect(vagas[0]?.veiculo).toEqual(OCUPADA.veiculo);
  });

  it.each([[[]], [{}], [[{ id: 1 }]], [[{ ...OCUPADA, veiculo: { id: 1 } }]]])(
    'should fail when the response is out of contract: %j',
    async (corpo) => {
      fetchMock.mockResolvedValue(fakeResponse(200, corpo));

      expect(await capturar(listarVagas('t', SINAL))).toBeInstanceOf(FalhaDeConexaoError);
    },
  );

  it('should send only the vehicle id when occupying', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, OCUPADA));

    await ocuparVaga(1, 12, 't', SINAL);

    expect(fetchMock.mock.calls[0]?.[0]).toMatch(/\/vagas\/1\/ocupacao$/);
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: 'PUT',
      body: '{"veiculoId":12}',
    });
  });

  it('should release with DELETE when the API answers an empty 204', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 204,
      json: () => Promise.reject(new SyntaxError('sem corpo')),
    });

    await expect(liberarVaga(3, 't', SINAL)).resolves.toBeUndefined();
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: 'DELETE' });
  });

  it.each([
    [409, 'VAGA_OCUPADA', 'vagaOcupada'],
    [409, 'VEICULO_EM_OUTRA_VAGA', 'veiculoEmOutraVaga'],
    [409, 'GRAVACAO_SIMULTANEA', 'simultaneo'],
    [404, 'VAGA_NAO_ENCONTRADA', 'naoEncontrado'],
    [404, 'VEICULO_NAO_ENCONTRADO', 'naoEncontrado'],
    [500, 'ERRO_INTERNO', 'falha'],
    [400, 'VALIDACAO_CAMPO', 'falha'],
  ])('should classify %i %s as %s', async (status, codigo, esperado) => {
    fetchMock.mockResolvedValue(fakeResponse(status, { codigo, mensagem: 'x', erros: [] }));

    const erro = await capturar(ocuparVaga(1, 12, 't', SINAL));

    expect(classificarRecusa(erro as ErroDeApi)).toBe(esperado);
  });
});
