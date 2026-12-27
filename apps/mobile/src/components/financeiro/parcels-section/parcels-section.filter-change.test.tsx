/**
 * QA F43, QA-07: troca de filtro mantém a lista anterior. `it.failing` documenta
 * o defeito aberto; ao corrigir, trocar por `it`.
 */
import { act, fireEvent, screen } from '@testing-library/react-native';
import type { EffectCallback } from 'react';

import { fakePageOfParcels, fakeParcel } from '@/test-utils/fake-parcel';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { ParcelsSection } from './parcels-section';

const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('@/hooks/use-auth', () => ({ useAuth: () => mockAuth }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return { useFocusEffect: (efeito: EffectCallback) => useEffect(efeito, [efeito]) };
});

const CARTAO_ANTERIOR = /^Registrar pagamento da parcela/;

let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
  fetchMock.mockResolvedValueOnce(fakeResponse(200, fakePageOfParcels([fakeParcel()])));
});

async function trocarFiltroCom(resposta: () => Promise<unknown>): Promise<void> {
  fetchMock.mockImplementation(resposta);
  renderWithSafeArea(<ParcelsSection onRegistrar={jest.fn()} />);
  await screen.findByRole('button', { name: CARTAO_ANTERIOR });
  await act(async () => {
    fireEvent.press(screen.getByText('Atrasadas'));
  });
}

describe('ParcelsSection ao trocar o filtro', () => {
  it.failing('should hide the previous list when the new filter is still loading', async () => {
    await trocarFiltroCom(() => new Promise(() => undefined));

    expect(screen.queryByRole('button', { name: CARTAO_ANTERIOR })).toBeNull();
  });

  it.failing('should offer a retry when the new filter fails to load', async () => {
    await trocarFiltroCom(() => Promise.reject(new TypeError('sem rede')));

    expect(screen.queryByRole('button', { name: 'Tentar novamente' })).not.toBeNull();
  });

  it.failing('should leave loading when the filter fails after an empty list', async () => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(fakeResponse(200, fakePageOfParcels([])));
    fetchMock.mockRejectedValue(new TypeError('sem rede'));
    renderWithSafeArea(<ParcelsSection onRegistrar={jest.fn()} />);
    await screen.findByText('Nenhuma parcela em aberto');

    await act(async () => {
      fireEvent.press(screen.getByText('Atrasadas'));
    });

    expect(screen.queryByText('Carregando parcelas…')).toBeNull();
  });
});
