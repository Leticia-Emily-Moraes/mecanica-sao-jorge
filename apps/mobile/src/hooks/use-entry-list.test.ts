import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { EffectCallback } from 'react';

import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { useEntryList } from './use-entry-list';

const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('./use-auth', () => ({ useAuth: () => mockAuth }));
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return { useFocusEffect: (efeito: EffectCallback) => useEffect(efeito, [efeito]) };
});

const PAGINA = {
  itens: [
    {
      id: 1,
      tipo: 'ENTRADA',
      valor: 10,
      data: '2026-11-18',
      descricao: null,
      pagamentoId: null,
      ordemServicoId: null,
    },
  ],
  pagina: 0,
  tamanho: 20,
  totalItens: 1,
  totalPaginas: 1,
};
let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
  fetchMock.mockResolvedValue(fakeResponse(200, PAGINA));
});

async function carregar(): Promise<{ current: ReturnType<typeof useEntryList> }> {
  const { result } = renderHook(() => useEntryList());
  await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));
  return result;
}

describe('useEntryList', () => {
  it('should query the typed period when applied', async () => {
    const result = await carregar();
    act(() => result.current.alterarCampo('de', '01/11/2026'));

    act(() => {
      result.current.aplicar();
    });

    await waitFor(() => expect(fetchMock.mock.lastCall?.[0]).toContain('dataInicio=2026-11-01'));
    expect(fetchMock.mock.lastCall?.[0]).not.toContain('dataFim');
  });

  it('should not call the API and should keep the list when the period is inverted', async () => {
    const result = await carregar();
    act(() => {
      result.current.alterarCampo('de', '02/11/2026');
      result.current.alterarCampo('ate', '01/11/2026');
    });
    const chamadas = fetchMock.mock.calls.length;

    act(() => {
      result.current.aplicar();
    });

    expect(result.current.errosDoPeriodo.ate).toBe('fin.lancamentos.erroPeriodo');
    expect(result.current.estado.tipo).toBe('sucesso');
    expect(fetchMock).toHaveBeenCalledTimes(chamadas);
  });
});
