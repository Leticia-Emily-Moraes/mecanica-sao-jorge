import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { EffectCallback } from 'react';

import { fakePageOfParcels, fakeParcel } from '@/test-utils/fake-parcel';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { useParcelList } from './use-parcel-list';

const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('./use-auth', () => ({ useAuth: () => mockAuth }));
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return { useFocusEffect: (efeito: EffectCallback) => useEffect(efeito, [efeito]) };
});

let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
  fetchMock.mockResolvedValue(fakeResponse(200, fakePageOfParcels([fakeParcel()])));
});

describe('useParcelList', () => {
  it('should load the open parcels without a status', async () => {
    const { result } = renderHook(() => useParcelList());

    await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));

    expect(result.current.status).toBeUndefined();
    expect(fetchMock.mock.calls[0][0]).not.toContain('status=');
  });

  it('should reload with the chosen status', async () => {
    const { result } = renderHook(() => useParcelList());
    await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));

    act(() => result.current.filtrar('PARCIAL'));

    await waitFor(() => expect(fetchMock.mock.lastCall?.[0]).toContain('status=PARCIAL'));
    expect(result.current.status).toBe('PARCIAL');
  });

  it('should report a connection error when the request fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('sem rede'));

    const { result } = renderHook(() => useParcelList());

    await waitFor(() => expect(result.current.estado.tipo).toBe('erroConexao'));
  });
});
