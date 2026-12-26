import { renderHook, waitFor } from '@testing-library/react-native';
import type { EffectCallback } from 'react';

import { fakeEntryDetail } from '@/test-utils/fake-entry';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { useEntry } from './use-entry';

const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('./use-auth', () => ({ useAuth: () => mockAuth }));
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return { useFocusEffect: (efeito: EffectCallback) => useEffect(efeito, [efeito]) };
});

let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
});

describe('useEntry', () => {
  it('should expose the entry returned by the API', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, fakeEntryDetail()));

    const { result } = renderHook(() => useEntry(31));

    await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/financeiro\/31$/);
  });

  it('should report not found without calling the API when the id is invalid', async () => {
    const { result } = renderHook(() => useEntry(null));

    await waitFor(() => expect(result.current.estado.tipo).toBe('naoEncontrado'));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
