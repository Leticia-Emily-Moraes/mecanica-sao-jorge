import { fireEvent, screen } from '@testing-library/react-native';
import type { EffectCallback } from 'react';
import { Text } from 'react-native';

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

let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
});

describe('ParcelsSection', () => {
  it('should hand the chosen parcel to the owner when register is pressed', async () => {
    const onRegistrar = jest.fn();
    fetchMock.mockResolvedValue(fakeResponse(200, fakePageOfParcels([fakeParcel()])));
    renderWithSafeArea(<ParcelsSection onRegistrar={onRegistrar} />);

    fireEvent.press(await screen.findByRole('button', { name: /^Registrar pagamento da parcela/ }));

    expect(onRegistrar).toHaveBeenCalledWith(fakeParcel());
  });

  it('should place the result notice after the filters', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, fakePageOfParcels([])));
    renderWithSafeArea(
      <ParcelsSection onRegistrar={jest.fn()} aviso={<Text>Aviso de teste</Text>} />,
    );
    await screen.findByText('Nenhuma parcela em aberto');

    const textos = screen.getAllByText(/^(Atrasadas|Aviso de teste|Nenhuma parcela em aberto)$/);

    expect(textos.map((texto) => texto.props.children)).toEqual([
      'Atrasadas',
      'Aviso de teste',
      'Nenhuma parcela em aberto',
    ]);
  });

  it('should show the filtered empty state when the status has no parcel', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, fakePageOfParcels([])));
    renderWithSafeArea(<ParcelsSection onRegistrar={jest.fn()} />);
    await screen.findByText('Nenhuma parcela em aberto');

    fireEvent.press(screen.getByText('Atrasadas'));

    expect(await screen.findByText('Nenhuma parcela neste filtro')).toBeTruthy();
  });

  it('should offer a retry when the connection fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('sem rede'));

    renderWithSafeArea(<ParcelsSection onRegistrar={jest.fn()} />);

    expect(await screen.findByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
  });
});
