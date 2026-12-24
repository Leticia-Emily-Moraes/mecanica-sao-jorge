import { act, renderHook, waitFor } from '@testing-library/react-native';

import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { useAuth } from './use-auth';
import { useOrderClientOptions } from './use-order-client-options';
import { useOrderVehicleOptions } from './use-order-vehicle-options';

jest.mock('./use-auth');
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));

const CLIENTES = {
  itens: [{ id: 1, nome: 'Cliente Ficticio', telefone: null, email: null }],
  pagina: 0,
  tamanho: 20,
  totalItens: 1,
  totalPaginas: 1,
};
const GOL = [{ id: 2, placa: 'JQP9C07', marca: 'VW', modelo: 'Gol' }];
let fetchMock: jest.Mock;

beforeEach(() => {
  (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
    tokenAtual: 'token-de-teste',
    tratarSessaoExpirada: jest.fn(async () => undefined),
  } as unknown as ReturnType<typeof useAuth>);
  fetchMock = mockFetch();
});

describe('useOrderClientOptions', () => {
  it('should stay ready when a later search fails', async () => {
    fetchMock.mockResolvedValueOnce(fakeResponse(200, CLIENTES));
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    const { result } = renderHook(() => useOrderClientOptions());
    await waitFor(() => expect(result.current.cargaInicial).toBe('pronto'));

    act(() => result.current.alterarTermo('ana'));
    act(() => result.current.buscarAgora());
    await waitFor(() => expect(result.current.estado.tipo).toBe('erroConexao'));

    expect(result.current.cargaInicial).toBe('pronto');
  });

  it('should report the first load failure', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    const { result } = renderHook(() => useOrderClientOptions());

    await waitFor(() => expect(result.current.cargaInicial).toBe('erroConexao'));
  });
});

describe('useOrderVehicleOptions', () => {
  it('should not call the API when there is no client', () => {
    const { result } = renderHook(() => useOrderVehicleOptions(null));

    expect(result.current.opcoes).toEqual({ tipo: 'semCliente' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should never show the vehicles of the previous client when the client changes', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, GOL));
    const vistos: string[] = [];
    const { result, rerender } = renderHook(
      ({ id }: { id: number }) => {
        const opcoes = useOrderVehicleOptions(id);
        vistos.push(`${id}:${opcoes.opcoes.tipo}`);
        return opcoes;
      },
      { initialProps: { id: 1 } },
    );
    await waitFor(() => expect(result.current.opcoes.tipo).toBe('sucesso'));

    fetchMock.mockReturnValue(new Promise<Response>(() => undefined));
    rerender({ id: 9 });

    expect(vistos).not.toContain('9:sucesso');
    expect(result.current.opcoes).toEqual({ tipo: 'carregando' });
  });

  it('should report an error when the vehicles cannot be loaded', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    const { result } = renderHook(() => useOrderVehicleOptions(1));

    await waitFor(() => expect(result.current.opcoes.tipo).toBe('erro'));
  });
});
