import { fireEvent, screen, within } from '@testing-library/react-native';
import type { EffectCallback } from 'react';

import { lerParcelaSelecionada } from '@/navigation/selected-parcel';
import { fakeEntry, fakePageOfEntries } from '@/test-utils/fake-entry';
import { fakePageOfParcels, fakeParcel } from '@/test-utils/fake-parcel';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';
import { spyConsole } from '@/test-utils/spy-console';

import FinanceiroScreen from './finance-screen';

const mockPush = jest.fn();
let mockParams: Record<string, string> = {};
const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('@/hooks/use-auth', () => ({ useAuth: () => mockAuth }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return {
    useRouter: () => ({ push: mockPush, setParams: jest.fn() }),
    useLocalSearchParams: () => mockParams,
    useFocusEffect: (efeito: EffectCallback) => useEffect(efeito, [efeito]),
  };
});

const URL_BASE = 'http://localhost:8080/api/v1';
let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
  mockPush.mockClear();
  mockAuth.tratarSessaoExpirada.mockClear();
  mockParams = {};
});

function responder(itens = [fakeParcel()]): void {
  fetchMock.mockResolvedValue(fakeResponse(200, fakePageOfParcels(itens)));
}

describe('FinanceiroScreen', () => {
  it('should announce loading and then list the open parcels', async () => {
    responder();

    renderWithSafeArea(<FinanceiroScreen />);

    expect(screen.getByLabelText('Carregando parcelas…')).toBeTruthy();
    expect(await screen.findByText('OS #0012 · Parcela 2 de 3')).toBeTruthy();
    expect(screen.getByText('1 parcela')).toBeTruthy();
    expect(fetchMock.mock.calls[0][0]).toBe(`${URL_BASE}/parcelas?page=0&size=20`);
  });

  it('should ask the API again with the chosen status', async () => {
    responder();
    renderWithSafeArea(<FinanceiroScreen />);
    await screen.findByText('1 parcela');

    fireEvent.press(screen.getByText('Atrasadas'));
    await screen.findByText('1 parcela');

    expect(fetchMock.mock.lastCall?.[0]).toBe(
      `${URL_BASE}/parcelas?status=ATRASADO&page=0&size=20`,
    );
  });

  it('should offer the paid parcels when nothing is open', async () => {
    responder([]);
    renderWithSafeArea(<FinanceiroScreen />);
    expect(await screen.findByText('Nenhuma parcela em aberto')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Ver parcelas pagas' }));

    expect(await screen.findByText('Nenhuma parcela neste filtro')).toBeTruthy();
    expect(fetchMock.mock.lastCall?.[0]).toBe(`${URL_BASE}/parcelas?status=PAGO&page=0&size=20`);
  });

  it('should show a retry when the connection fails and recover with it', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('sem rede'));
    renderWithSafeArea(<FinanceiroScreen />);
    const tentar = await screen.findByRole('button', { name: 'Tentar novamente' });
    responder();

    fireEvent.press(tentar);

    expect(await screen.findByText('OS #0012 · Parcela 2 de 3')).toBeTruthy();
  });

  it('should end the session and show no data on 401', async () => {
    fetchMock.mockResolvedValue(fakeResponse(401));
    const lerConsole = spyConsole();

    renderWithSafeArea(<FinanceiroScreen />);
    await screen.findByText('Financeiro');
    await new Promise((resolver) => setTimeout(resolver, 0));

    expect(mockAuth.tratarSessaoExpirada).toHaveBeenCalled();
    expect(screen.queryByText(/Cliente Fictício/)).toBeNull();
    expect(lerConsole()).not.toContain('Cliente');
  });

  it('should keep the chosen parcel in memory and open the payment by id only', async () => {
    responder();
    renderWithSafeArea(<FinanceiroScreen />);

    fireEvent.press(await screen.findByRole('button', { name: /^Registrar pagamento da parcela/ }));

    expect(mockPush).toHaveBeenCalledWith('/financeiro/parcelas/7/pagamento');
    expect(lerParcelaSelecionada(7)).toEqual(fakeParcel());
  });

  it('should switch to the entries tab and open an entry by id', async () => {
    responder();
    renderWithSafeArea(<FinanceiroScreen />);
    await screen.findByText('1 parcela');
    fetchMock.mockResolvedValue(fakeResponse(200, fakePageOfEntries([fakeEntry()])));

    fireEvent.press(screen.getByRole('tab', { name: 'Lançamentos' }));
    fireEvent.press(await screen.findByRole('button', { name: /^Entrada, mais/ }));

    expect(mockPush).toHaveBeenCalledWith('/financeiro/lancamentos/31');
  });

  it('should confirm a registered payment', async () => {
    mockParams = { aviso: 'pagamentoRegistrado', avisoId: '1' };
    responder();

    renderWithSafeArea(<FinanceiroScreen />);

    expect(await screen.findByText('Pagamento registrado.')).toBeTruthy();
  });

  it('should open the manual entry form from the entries tab', async () => {
    responder();
    renderWithSafeArea(<FinanceiroScreen />);
    await screen.findByText('1 parcela');
    fetchMock.mockResolvedValue(fakeResponse(200, fakePageOfEntries([fakeEntry()])));

    fireEvent.press(screen.getByRole('tab', { name: 'Lançamentos' }));
    await screen.findByText('1 lançamento');
    fireEvent.press(screen.getByRole('button', { name: 'Novo lançamento' }));

    expect(mockPush).toHaveBeenCalledWith('/financeiro/lancamentos/novo');
  });

  it('should confirm a registered entry', async () => {
    mockParams = { aviso: 'lancamentoRegistrado', avisoId: '1' };
    responder();

    renderWithSafeArea(<FinanceiroScreen />);

    expect(await screen.findByText('Lançamento registrado.')).toBeTruthy();
  });

  it('should render the entry confirmation inside the entry list', async () => {
    mockParams = { aviso: 'lancamentoRegistrado', avisoId: '1' };
    responder();
    renderWithSafeArea(<FinanceiroScreen />);
    await screen.findByText('1 parcela');

    fireEvent.press(screen.getByRole('tab', { name: 'Lançamentos' }));

    const lista = await screen.findByTestId('entry-list');
    expect(within(lista).getByText('Lançamento registrado.')).toBeTruthy();
    expect(screen.getAllByText('Lançamento registrado.')).toHaveLength(1);
  });
});
