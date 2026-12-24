import { act, renderHook } from '@testing-library/react-native';

import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { useAuth } from './use-auth';
import { useOrderForm } from './use-order-form';

jest.mock('./use-auth');

const tratarSessaoExpirada = jest.fn(async () => undefined);
type Formulario = { current: ReturnType<typeof useOrderForm> };

function preencher(result: Formulario, previsao = '30122026'): void {
  act(() => result.current.escolherCliente({ id: 1, nome: 'Cliente Ficticio' }));
  act(() => result.current.escolherVeiculo(2));
  act(() => result.current.escreverDescricao('  Barulho  '));
  act(() => result.current.escreverPrevisao(previsao));
}

async function enviar(result: Formulario): Promise<void> {
  await act(async () => {
    await result.current.enviar();
  });
}

describe('useOrderForm', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2026-12-24T12:00:00Z') });
    tratarSessaoExpirada.mockClear();
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada,
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should point at each missing field and send nothing when the form is empty', async () => {
    const { result } = renderHook(() => useOrderForm());

    await enviar(result);

    expect(result.current.errosDeCampo).toEqual({
      clienteId: 'os.criar.erro.clienteObrigatorio',
      descricaoProblema: 'os.criar.erro.problemaObrigatorio',
      previsaoEntrega: 'os.criar.erro.previsaoObrigatoria',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['23122026', 'os.criar.erro.previsaoPassada'],
    ['31022027', 'os.criar.erro.previsaoInvalida'],
  ])('should refuse the date %s without calling the API', async (digitada, chave) => {
    const { result } = renderHook(() => useOrderForm());
    preencher(result, digitada);

    await enviar(result);

    expect(result.current.errosDeCampo).toEqual({ previsaoEntrega: chave });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should send the trimmed text and the ISO date when the date is today', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, { id: 211, status: 'ABERTA' }));
    const { result } = renderHook(() => useOrderForm());
    preencher(result, '24122026');

    await enviar(result);

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      clienteId: 1,
      veiculoId: 2,
      descricaoProblema: 'Barulho',
      previsaoEntrega: '2026-12-24',
    });
    expect(result.current.salvo).toMatchObject({ id: 211 });
  });

  it('should clear the vehicle when the client changes', () => {
    const { result } = renderHook(() => useOrderForm());
    preencher(result);

    act(() => result.current.escolherCliente({ id: 9, nome: 'Outro Ficticio' }));

    expect(result.current.valores).toMatchObject({ clienteId: 9, veiculoId: null });
  });

  it('should keep the vehicle when the same client is chosen again', () => {
    const { result } = renderHook(() => useOrderForm());
    preencher(result);

    act(() => result.current.escolherCliente({ id: 1, nome: 'Cliente Ficticio' }));

    expect(result.current.valores.veiculoId).toBe(2);
  });

  it('should make a single request when submitted twice', async () => {
    let responder: (resposta: Response) => void = () => undefined;
    fetchMock.mockReturnValue(new Promise<Response>((resolver) => (responder = resolver)));
    const { result } = renderHook(() => useOrderForm());
    preencher(result);

    await act(async () => {
      const primeiro = result.current.enviar();
      const segundo = result.current.enviar();
      responder(fakeResponse(201, { id: 211, status: 'ABERTA' }));
      await Promise.all([primeiro, segundo]);
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    [422, 'VEICULO_DE_OUTRO_CLIENTE', 'Veículo não pertence ao cliente informado', 'erroRegra'],
    [404, 'CLIENTE_NAO_ENCONTRADO', 'Cliente não encontrado', 'naoEncontrado'],
  ])(
    'should keep the typed data and expose the API message when the API answers %s',
    async (status, codigo, mensagem, estado) => {
      fetchMock.mockResolvedValue(fakeResponse(status, { codigo, mensagem }));
      const { result } = renderHook(() => useOrderForm());
      preencher(result);

      await enviar(result);

      expect(result.current.estadoEnvio).toBe(estado);
      expect(result.current.mensagemDaApi).toBe(mensagem);
      expect(result.current.valores.descricaoProblema).toBe('  Barulho  ');
    },
  );

  it.each([
    ['os.form.previsaoEntrega.passada', 'os.criar.erro.previsaoPassada'],
    [null, 'os.criar.erro.campoRecusado'],
  ])('should translate the API field error with key %s', async (chave, esperada) => {
    fetchMock.mockResolvedValue(
      fakeResponse(400, { erros: [{ campo: 'previsaoEntrega', chave }] }),
    );
    const { result } = renderHook(() => useOrderForm());
    preencher(result);

    await enviar(result);

    expect(result.current.errosDeCampo).toEqual({ previsaoEntrega: esperada });
  });

  it('should report a connection error when the network fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    const { result } = renderHook(() => useOrderForm());
    preencher(result);

    await enviar(result);

    expect(result.current.estadoEnvio).toBe('erroConexao');
    expect(result.current.valores.veiculoId).toBe(2);
  });

  it('should hand the session over when the API answers 401', async () => {
    fetchMock.mockResolvedValue(fakeResponse(401));
    const { result } = renderHook(() => useOrderForm());
    preencher(result);

    await enviar(result);

    expect(tratarSessaoExpirada).toHaveBeenCalledTimes(1);
  });
});
