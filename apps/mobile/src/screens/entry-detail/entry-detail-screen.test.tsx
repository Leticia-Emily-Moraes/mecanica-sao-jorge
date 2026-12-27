import { fireEvent, screen } from '@testing-library/react-native';
import type { EffectCallback } from 'react';
import { AccessibilityInfo } from 'react-native';

import { fakeEntryDetail } from '@/test-utils/fake-entry';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import LancamentoScreen from './entry-detail-screen';

const mockRouter = {
  push: jest.fn(),
  back: jest.fn(),
  replace: jest.fn(),
  canGoBack: jest.fn(() => true),
};
let mockParams: Record<string, string> = {};
const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('@/hooks/use-auth', () => ({ useAuth: () => mockAuth }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return {
    useRouter: () => mockRouter,
    useLocalSearchParams: () => mockParams,
    useFocusEffect: (efeito: EffectCallback) => useEffect(efeito, [efeito]),
  };
});

const URL_BASE = 'http://localhost:8080/api/v1';
let fetchMock: jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  fetchMock = mockFetch();
  mockParams = { lancamentoId: '31' };
});

describe('LancamentoScreen', () => {
  it('should announce loading, show the entry and open its service order', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, fakeEntryDetail()));

    renderWithSafeArea(<LancamentoScreen />);

    expect(screen.getByLabelText('Carregando lançamento…')).toBeTruthy();
    fireEvent.press(await screen.findByRole('button', { name: 'Abrir ordem de serviço 0012' }));
    expect(fetchMock.mock.calls[0][0]).toBe(`${URL_BASE}/financeiro/31`);
    expect(mockRouter.push).toHaveBeenCalledWith('/ordens-servico/12');
  });

  it('should offer the way back when the entry does not exist', async () => {
    fetchMock.mockResolvedValue(fakeResponse(404));
    renderWithSafeArea(<LancamentoScreen />);

    fireEvent.press(await screen.findByRole('button', { name: 'Voltar para a lista' }));

    expect(screen.getByText('Lançamento não encontrado')).toBeTruthy();
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('should not call the API for an invalid id', async () => {
    mockParams = { lancamentoId: 'abc' };

    renderWithSafeArea(<LancamentoScreen />);

    expect(await screen.findByText('Lançamento não encontrado')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should retry after a connection failure', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('sem rede'));
    renderWithSafeArea(<LancamentoScreen />);
    const tentar = await screen.findByRole('button', { name: 'Tentar novamente' });
    fetchMock.mockResolvedValue(fakeResponse(200, fakeEntryDetail()));

    fireEvent.press(tentar);

    expect(await screen.findByText('Pagamento da OS')).toBeTruthy();
  });

  it('should end the session and show no data on 401', async () => {
    fetchMock.mockResolvedValue(fakeResponse(401));

    renderWithSafeArea(<LancamentoScreen />);
    await new Promise((resolver) => setTimeout(resolver, 0));

    expect(mockAuth.tratarSessaoExpirada).toHaveBeenCalled();
    expect(screen.queryByText('Pagamento fictício')).toBeNull();
  });

  it.each([
    ['the connection fails', () => fetchMock.mockRejectedValue(new TypeError('sem rede'))],
    ['the entry does not exist', () => fetchMock.mockResolvedValue(fakeResponse(404))],
  ])('should move the screen reader focus to the message when %s', async (_caso, preparar) => {
    const focar = jest.spyOn(AccessibilityInfo, 'setAccessibilityFocus');
    focar.mockClear();
    jest.spyOn(require('react-native'), 'findNodeHandle').mockReturnValue(42);
    preparar();

    renderWithSafeArea(<LancamentoScreen />);
    await screen.findByRole('button', { name: 'Voltar para a lista' });

    expect(focar).toHaveBeenCalledWith(42);
  });
});
