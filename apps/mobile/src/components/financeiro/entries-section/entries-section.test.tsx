import { act, fireEvent, screen } from '@testing-library/react-native';
import type { EffectCallback } from 'react';
import { AccessibilityInfo } from 'react-native';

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

  it('should keep "Todos" selected and send no type at first', async () => {
    responder();
    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);
    await screen.findByText('1 lançamento');

    expect(screen.getByRole('radio', { name: 'Todos', checked: true })).toBeTruthy();
    expect(fetchMock.mock.calls[0][0]).not.toContain('tipo=');
  });

  it('should combine the type with the applied period when both are chosen', async () => {
    responder();
    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);
    await screen.findByText('1 lançamento');
    digitarPeriodo('01112026', '30112026');
    await screen.findByText('1 lançamento');

    fireEvent.press(screen.getByRole('radio', { name: 'Saída' }));
    await screen.findByText('1 lançamento');

    expect(fetchMock.mock.lastCall?.[0]).toBe(
      `${URL_BASE}/financeiro?tipo=SAIDA&dataInicio=2026-11-01&dataFim=2026-11-30&page=0&size=20`,
    );
  });

  it('should keep the type on the next page and restart at page zero when it changes', async () => {
    fetchMock.mockImplementation((url: string) => {
      const page = Number(new URL(url).searchParams.get('page'));
      const itens = [fakeEntry({ id: page + 1 })];
      return Promise.resolve(
        fakeResponse(200, { itens, pagina: page, tamanho: 20, totalItens: 2, totalPaginas: 2 }),
      );
    });
    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);
    await screen.findByText('2 lançamentos');
    fireEvent.press(screen.getByRole('radio', { name: 'Entrada' }));
    await screen.findByText('2 lançamentos');

    await act(async () => {
      fireEvent(screen.getByTestId('entry-list'), 'endReached');
    });
    fireEvent.press(screen.getByRole('radio', { name: 'Saída' }));
    await screen.findByText('2 lançamentos');

    expect(fetchMock.mock.calls.slice(1).map(([url]) => String(url).split('?')[1])).toEqual([
      'tipo=ENTRADA&page=0&size=20',
      'tipo=ENTRADA&page=1&size=20',
      'tipo=SAIDA&page=0&size=20',
    ]);
  });

  it.each([
    ['still loading', () => new Promise<Response>(() => undefined), 'Carregando lançamentos…'],
    ['failing', () => Promise.reject(new TypeError('sem rede')), 'Tentar novamente'],
  ])('should drop the previous list when the new filter is %s', async (_caso, resposta, texto) => {
    responder();
    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);
    await screen.findByText('1 lançamento');
    fetchMock.mockImplementation(resposta);

    await act(async () => {
      fireEvent.press(screen.getByRole('radio', { name: 'Entrada' }));
    });

    expect(screen.queryByText('Pagamento fictício')).toBeNull();
    expect(screen.getByText(texto)).toBeTruthy();
  });

  it('should announce loading again when the filter changes', async () => {
    const anuncio = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    responder();
    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);
    await screen.findByText('1 lançamento');
    anuncio.mockClear();

    fireEvent.press(screen.getByRole('radio', { name: 'Entrada' }));
    await screen.findByText('1 lançamento');

    expect(anuncio).toHaveBeenCalledWith('Carregando lançamentos…');
  });

  it('should announce the empty state on the first load', async () => {
    const anuncio = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    anuncio.mockClear();
    responder([]);

    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);
    await screen.findByText('Ainda não há lançamentos.');

    expect(anuncio).toHaveBeenCalledWith('Nenhum lançamento no período');
  });

  it('should name the chosen type when the filtered list is empty', async () => {
    responder([]);
    renderWithSafeArea(<EntriesSection onAbrir={jest.fn()} onNovo={onNovo} />);
    await screen.findByText('Ainda não há lançamentos.');

    fireEvent.press(screen.getByRole('radio', { name: 'Saída' }));

    expect(await screen.findByText('Não há saídas para os filtros escolhidos.')).toBeTruthy();
  });
});
