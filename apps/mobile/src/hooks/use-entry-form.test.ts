import { act, renderHook } from '@testing-library/react-native';

import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { useEntryForm } from './use-entry-form';

const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('./use-auth', () => ({ useAuth: () => mockAuth }));

const URL_BASE = 'http://localhost:8080/api/v1';
let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
  mockAuth.tratarSessaoExpirada.mockClear();
});

function preencher() {
  const { result } = renderHook(() => useEntryForm());
  act(() => {
    result.current.alterar('tipo', 'SAIDA');
    result.current.alterar('valor', '86,90');
    result.current.alterar('descricao', '  Conta fictícia  ');
    result.current.alterar('data', '05/11/2026');
  });
  return result;
}

describe('useEntryForm', () => {
  it('should send only the four fields when the entry is valid', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, { id: 9 }));
    const result = preencher();

    await act(() => result.current.enviar());

    expect(result.current.estadoEnvio).toBe('salvo');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(`${URL_BASE}/financeiro`);
    expect(fetchMock.mock.calls[0][1].method).toBe('POST');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      tipo: 'SAIDA',
      valor: 86.9,
      descricao: 'Conta fictícia',
      data: '2026-11-05',
    });
  });

  it('should send nothing when the form is empty', async () => {
    const { result } = renderHook(() => useEntryForm());

    await act(() => result.current.enviar());

    expect(result.current.errosDeCampo.tipo).toBe('fin.manual.erroTipo');
    expect(result.current.recusas).toBe(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should send a single request when submitted twice', async () => {
    let responder: (resposta: Response) => void = () => {};
    fetchMock.mockReturnValue(
      new Promise<Response>((resolve) => {
        responder = resolve;
      }),
    );
    const result = preencher();

    await act(async () => {
      void result.current.enviar();
      void result.current.enviar();
      responder(fakeResponse(201, { id: 9 }));
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('should keep the typed values when the connection fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('sem rede'));
    const result = preencher();

    await act(() => result.current.enviar());

    expect(result.current.estadoEnvio).toBe('erroConexao');
    expect(result.current.valores.valor).toBe('86,90');
  });

  it('should show the app message on the field the API refuses without a key', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(400, {
        codigo: 'VALIDACAO_CAMPO',
        erros: [{ campo: 'data', mensagem: 'detalhe interno' }],
      }),
    );
    const result = preencher();

    await act(() => result.current.enviar());

    expect(result.current.errosDeCampo.data).toBe('fin.manual.erroDataFutura');
    expect(result.current.recusaGeral).toBe(false);
  });

  it('should drop the session when the API answers 401', async () => {
    fetchMock.mockResolvedValue(fakeResponse(401, {}));
    const result = preencher();

    await act(() => result.current.enviar());

    expect(mockAuth.tratarSessaoExpirada).toHaveBeenCalledTimes(1);
  });
});
