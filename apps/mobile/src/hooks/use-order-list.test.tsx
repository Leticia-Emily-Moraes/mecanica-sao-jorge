import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useFocusEffect } from 'expo-router';
import { useEffect } from 'react';

import { SEARCH_DEBOUNCE_MS } from '@/config/search';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { useAuth } from './use-auth';
import { useOrderList } from './use-order-list';

jest.mock('./use-auth');
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));
// O caso de troca de filtro precisa do foco como no app: roda quando o efeito muda.

function ordem(id: number): unknown {
  return {
    id,
    status: 'ABERTA',
    previsaoEntrega: '2026-12-30',
    valorTotal: 0,
    cliente: { id: 1, nome: 'Cliente Ficticio' },
    veiculo: { id: 2, placa: 'JQP9C07', modelo: 'Gol' },
  };
}

function pagina(ids: number[], numero = 0, totalPaginas = 1): Response {
  return fakeResponse(200, {
    itens: ids.map(ordem),
    pagina: numero,
    tamanho: 20,
    totalItens: ids.length === 0 ? 0 : ids.length + (totalPaginas - 1),
    totalPaginas,
  });
}

function urls(fetchMock: jest.Mock): string[] {
  return fetchMock.mock.calls.map((chamada) => String(chamada[0]).replace(/^.*\/api\/v1/, ''));
}

describe('useOrderList', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    jest.useFakeTimers();
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should send status and reload when a filter is chosen', async () => {
    fetchMock.mockResolvedValue(pagina([1]));
    const { result } = renderHook(() => useOrderList());
    await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));

    act(() => result.current.filtrar('CANCELADA'));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    expect(urls(fetchMock)[1]).toBe('/ordens-servico?status=CANCELADA&page=0&size=20');
    expect(result.current.mostrarFiltros).toBe(true);
  });

  it('should not keep the previous list when the new filter fails to load', async () => {
    jest.mocked(useFocusEffect).mockImplementation((efeito) => useEffect(efeito, [efeito]));
    fetchMock.mockResolvedValueOnce(pagina([1]));
    fetchMock.mockRejectedValue(new TypeError('sem rede'));
    const { result } = renderHook(() => useOrderList());
    await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));

    act(() => result.current.filtrar('CANCELADA'));

    await waitFor(() => expect(result.current.estado.tipo).toBe('erroConexao'));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('should call the API once when the typing pauses', async () => {
    fetchMock.mockResolvedValue(pagina([1]));
    const { result } = renderHook(() => useOrderList());
    await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));

    for (const termo of ['J', 'JQ', 'JQP']) {
      act(() => result.current.alterarTermo(termo));
      act(() => {
        jest.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1);
      });
    }
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(async () => {
      jest.advanceTimersByTime(1);
    });

    expect(urls(fetchMock).slice(1)).toEqual(['/ordens-servico?q=JQP&page=0&size=20']);
  });

  it('should append the next page without repeating orders when the end is reached', async () => {
    fetchMock.mockResolvedValueOnce(pagina([2, 1], 0, 2));
    fetchMock.mockResolvedValueOnce(pagina([1, 0 + 3], 1, 2));
    const { result } = renderHook(() => useOrderList());
    await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));

    await act(async () => {
      result.current.carregarMais();
    });

    const { estado } = result.current;
    expect(estado.tipo === 'sucesso' && estado.itens.map((item) => item.id)).toEqual([2, 1, 3]);
    expect(urls(fetchMock)[1]).toBe('/ordens-servico?page=1&size=20');
  });

  it('should hide the filters when there is no order at all', async () => {
    fetchMock.mockResolvedValue(pagina([]));
    const { result } = renderHook(() => useOrderList());

    await waitFor(() => expect(result.current.estado.tipo).toBe('vazio'));

    expect(result.current.mostrarFiltros).toBe(false);
  });

  it('should report a connection error when the API cannot be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    const { result } = renderHook(() => useOrderList());

    await waitFor(() => expect(result.current.estado.tipo).toBe('erroConexao'));
  });
});
