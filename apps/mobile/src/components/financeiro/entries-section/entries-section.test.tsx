import { fireEvent, screen } from '@testing-library/react-native';
import type { EffectCallback } from 'react';

import { fakeEntry, fakePageOfEntries } from '@/test-utils/fake-entry';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { EntriesSection } from './entries-section';

const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('@/hooks/use-auth', () => ({ useAuth: () => mockAuth }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return { useFocusEffect: (efeito: EffectCallback) => useEffect(efeito, [efeito]) };
});

const URL_BASE = 'http://localhost:8080/api/v1';
const onNovo = jest.fn();
let fetchMock: jest.Mock;

beforeEach(() => {
  onNovo.mockClear();
  fetchMock = mockFetch();
});

function responder(itens = [fakeEntry()]): void {
  fetchMock.mockResolvedValue(fakeResponse(200, fakePageOfEntries(itens)));
}

function digitarPeriodo(de: string, ate: string): void {
  fireEvent.changeText(screen.getByLabelText('De'), de);
  fireEvent.changeText(screen.getByLabelText('Até'), ate);
  fireEvent.press(screen.getByRole('button', { name: 'Aplicar período' }));
}

describe('EntriesSection', () => {
  it('should announce loading and then list the entries', async () => {
    responder();

    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);

    expect(screen.getByLabelText('Carregando lançamentos…')).toBeTruthy();
    expect(await screen.findByText('1 lançamento')).toBeTruthy();
    expect(screen.getByText('Pagamento fictício')).toBeTruthy();
    expect(fetchMock.mock.calls[0][0]).toBe(`${URL_BASE}/financeiro?page=0&size=20`);
  });

  it('should ask the API for the applied period', async () => {
    responder();
    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);
    await screen.findByText('1 lançamento');

    digitarPeriodo('01112026', '30112026');
    await screen.findByText('1 lançamento');

    expect(fetchMock.mock.lastCall?.[0]).toBe(
      `${URL_BASE}/financeiro?dataInicio=2026-11-01&dataFim=2026-11-30&page=0&size=20`,
    );
  });

  it('should keep the list and call nothing when the end date is before the start', async () => {
    responder();
    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);
    await screen.findByText('1 lançamento');

    digitarPeriodo('30112026', '01112026');

    expect(screen.getByText(/Data final não pode ser anterior à inicial/)).toBeTruthy();
    expect(screen.getByText('Pagamento fictício')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('should describe the empty period and offer to adjust it', async () => {
    responder([]);

    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);

    expect(await screen.findByText('Ainda não há lançamentos.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ajustar o período' })).toBeTruthy();
  });

  it('should show a retry when the connection fails and recover with it', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('sem rede'));
    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);
    const tentar = await screen.findByRole('button', { name: 'Tentar novamente' });
    responder();

    fireEvent.press(tentar);

    expect(await screen.findByText('Pagamento fictício')).toBeTruthy();
  });

  it('should open the manual entry form from the list', async () => {
    responder();
    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);
    await screen.findByText('1 lançamento');

    fireEvent.press(screen.getByRole('button', { name: 'Novo lançamento' }));

    expect(onNovo).toHaveBeenCalledTimes(1);
  });

  it('should offer a single shortcut to the manual entry when the list is empty', async () => {
    responder([]);
    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);
    await screen.findByText('Ainda não há lançamentos.');

    fireEvent.press(screen.getByRole('button', { name: 'Novo lançamento' }));

    expect(onNovo).toHaveBeenCalledTimes(1);
  });
});
