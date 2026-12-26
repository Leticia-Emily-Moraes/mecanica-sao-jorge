import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useFocusEffect } from 'expo-router';

import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { parcelaDaApi, respostaDeParcelas } from '@/test-utils/fake-parcelas';
import type { Parcela } from '@/services/parcelas-types';

import { useAuth } from './use-auth';
import { usePendingPayments } from './use-pending-payments';

jest.mock('@/hooks/use-auth');
jest.mock('./use-auth');
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));

type Resposta = Response | Promise<Response>;

const semRede = (): Promise<Response> => Promise.reject(new TypeError('Network request failed'));

describe('usePendingPayments', () => {
  let parcelas: ReadonlyArray<Parcela>;
  let falha: { lista?: () => Resposta; resumo?: () => Resposta };
  let focos: Set<Parameters<typeof useFocusEffect>[0]>;
  let fetchMock: jest.Mock;
  const tratarSessaoExpirada = jest.fn(async () => undefined);

  function chamadas(): ReadonlyArray<string> {
    return fetchMock.mock.calls.map(([url]) => String(url).replace(/^.*\/api\/v1/, ''));
  }

  function voltar(): void {
    act(() => focos.forEach((efeito) => void efeito()));
    act(() => focos.forEach((efeito) => void efeito()));
  }

  async function montar() {
    const hook = renderHook(() => usePendingPayments());
    await waitFor(() => expect(hook.result.current.primeiraCarga).toBe(false));
    return hook;
  }

  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada,
    } as unknown as ReturnType<typeof useAuth>);
    focos = new Set();
    jest.mocked(useFocusEffect).mockImplementation((efeito) => {
      focos.add(efeito);
    });
    parcelas = Array.from({ length: 45 }, (_, i) => parcelaDaApi(i + 1));
    falha = {};
    fetchMock = mockFetch();
    fetchMock.mockImplementation((url: string) => {
      const substituta = url.endsWith('/resumo') ? falha.resumo : falha.lista;
      return substituta?.() ?? respostaDeParcelas(url, parcelas);
    });
  });

  it('should stay in the first load until both calls answered', async () => {
    falha.resumo = () => new Promise<Response>(() => undefined);

    const { result } = renderHook(() => usePendingPayments());

    await waitFor(() => expect(result.current.lista.tipo).toBe('sucesso'));
    expect(result.current.primeiraCarga).toBe(true);
    expect(result.current.resumo.tipo).toBe('carregando');
  });

  it('should load every page without repeating or skipping when asked for more', async () => {
    const { result } = await montar();

    act(() => result.current.carregarMais());
    await waitFor(() => expect(result.current.lista).toMatchObject({ carregandoMais: false }));
    act(() => result.current.carregarMais());
    await waitFor(() => expect(result.current.lista).toMatchObject({ temMais: false }));

    const lista = result.current.lista;
    expect(lista.tipo === 'sucesso' ? lista.itens.map((p) => p.id) : []).toEqual(
      parcelas.map((p) => p.id),
    );
  });

  it('should keep the loaded rows and fetch only the failed page when retried', async () => {
    const { result } = await montar();
    falha.lista = semRede;
    act(() => result.current.carregarMais());
    await waitFor(() => expect(result.current.lista).toMatchObject({ falhaAoCarregarMais: true }));
    expect(result.current.lista).toMatchObject({ total: 45 });

    falha.lista = undefined;
    fetchMock.mockClear();
    act(() => result.current.carregarMais());
    await waitFor(() => expect(result.current.lista).toMatchObject({ carregandoMais: false }));

    expect(chamadas()).toEqual(['/parcelas?page=1&size=20']);
  });

  it('should reload summary and first page when the screen gets focus again', async () => {
    const { result } = await montar();
    parcelas = [parcelaDaApi(1, { saldo: 100, status: 'PARCIAL' })];
    fetchMock.mockClear();

    voltar();

    await waitFor(() =>
      expect(result.current.resumo).toMatchObject({ dados: { totalAReceber: 100 } }),
    );
    await waitFor(() => expect(result.current.lista).toMatchObject({ total: 1 }));
    expect([...chamadas()].sort()).toEqual(['/parcelas/resumo', '/parcelas?page=0&size=20']);
  });

  it('should keep the data and flag it when the reload fails', async () => {
    const { result } = await montar();
    falha = { lista: semRede, resumo: semRede };

    voltar();

    await waitFor(() => expect(result.current.falhaAoAtualizar).toBe(true));
    await waitFor(() => expect(result.current.atualizando).toBe(false));
    expect(result.current.lista).toMatchObject({ tipo: 'sucesso', total: 45 });
    expect(result.current.resumo).toMatchObject({ tipo: 'sucesso' });
  });

  it('should show a new installment when an empty list gets focus again', async () => {
    parcelas = [];
    const { result } = await montar();
    expect(result.current.lista.tipo).toBe('vazio');

    parcelas = [parcelaDaApi(1)];
    voltar();

    await waitFor(() => expect(result.current.lista.tipo).toBe('sucesso'));
  });

  it('should reload from the first page when focus arrives during a next page', async () => {
    const { result } = await montar();
    falha.lista = () => new Promise<Response>(() => undefined);
    act(() => result.current.carregarMais());
    falha.lista = undefined;
    fetchMock.mockClear();

    voltar();

    await waitFor(() => expect(result.current.atualizando).toBe(false));
    expect(chamadas()).toContain('/parcelas?page=0&size=20');
    expect(result.current.lista).toMatchObject({ carregandoMais: false });
  });

  it('should retry only the call that failed', async () => {
    falha.resumo = () => fakeResponse(500, {});
    const { result } = await montar();
    expect(result.current.lista.tipo).toBe('sucesso');
    expect(result.current.resumo.tipo).toBe('erroConexao');

    falha.resumo = undefined;
    fetchMock.mockClear();
    act(() => result.current.tentarResumo());

    await waitFor(() => expect(result.current.resumo.tipo).toBe('sucesso'));
    expect(chamadas()).toEqual(['/parcelas/resumo']);
  });

  it('should end the session when the API answers 401', async () => {
    falha = { lista: () => fakeResponse(401, {}), resumo: () => fakeResponse(401, {}) };

    renderHook(() => usePendingPayments());

    await waitFor(() => expect(tratarSessaoExpirada).toHaveBeenCalled());
  });
});
