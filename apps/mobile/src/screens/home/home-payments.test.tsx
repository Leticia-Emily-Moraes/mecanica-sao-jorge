import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useFocusEffect } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { AccessibilityInfo, FlatList } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAuth } from '@/hooks/use-auth';
import type { Parcela } from '@/services/parcelas-types';
import { parcelaDaApi, respostaDeParcelas } from '@/test-utils/fake-parcelas';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import InicioScreen from './home-screen';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@/hooks/use-auth');
jest.mock('react-native/Libraries/ReactNative/RendererProxy', () => ({
  ...jest.requireActual('react-native/Libraries/ReactNative/RendererProxy'),
  findNodeHandle: jest.fn((ref: unknown) => (ref ? 42 : null)),
}));
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useFocusEffect: jest.fn(),
}));

type Resposta = () => Response | Promise<Response>;

const METRICAS_DE_TESTE = {
  frame: { x: 0, y: 0, width: 360, height: 740 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};
const TENTAR_LISTA = 'Tentar novamente, carregar os pagamentos';
const TENTAR_TOTAIS = 'Tentar novamente, carregar os totais';
const TENTAR_MAIS = 'Tentar novamente, carregar mais parcelas';

const semRede: Resposta = () => Promise.reject(new TypeError('Network request failed'));
const nunca: Resposta = () => new Promise<Response>(() => undefined);

describe('InicioScreen: pagamentos pendentes', () => {
  let parcelas: ReadonlyArray<Parcela>;
  let falha: { vagas?: Resposta; lista?: Resposta; resumo?: Resposta };
  let focos: Set<Parameters<typeof useFocusEffect>[0]>;
  let fetchMock: jest.Mock;
  let anunciar: jest.SpyInstance;
  let focar: jest.SpyInstance;
  const tratarSessaoExpirada = jest.fn(async () => undefined);

  function responder(url: string): Response | Promise<Response> {
    if (url.endsWith('/vagas')) {
      return (
        falha.vagas?.() ??
        fakeResponse(200, [{ id: 1, numero: 1, veiculo: null, ocupadaDesde: null }])
      );
    }
    const substituta = url.endsWith('/resumo') ? falha.resumo : falha.lista;
    return substituta?.() ?? respostaDeParcelas(url, parcelas);
  }

  function chamadas(): ReadonlyArray<string> {
    return fetchMock.mock.calls.map(([url]) => String(url).replace(/^.*\/api\/v1/, ''));
  }

  function renderInicio(): void {
    render(
      <SafeAreaProvider initialMetrics={METRICAS_DE_TESTE}>
        <InicioScreen />
      </SafeAreaProvider>,
    );
  }

  function lista() {
    return screen.UNSAFE_getByType(FlatList<Parcela>);
  }

  function ids(): ReadonlyArray<number> {
    return (lista().props.data as ReadonlyArray<Parcela>).map((parcela) => parcela.id);
  }

  function voltarAoInicio(): void {
    act(() => focos.forEach((efeito) => void efeito()));
    act(() => focos.forEach((efeito) => void efeito()));
  }

  function fimDaLista(): void {
    act(() => lista().props.onEndReached?.({ distanceFromEnd: 0 }));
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
    anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    anunciar.mockClear();
    focar = jest.spyOn(AccessibilityInfo, 'setAccessibilityFocus');
    focar.mockClear();
    parcelas = [
      parcelaDaApi(1, { vencimento: '2026-10-01', status: 'ATRASADO', saldo: 1250 }),
      parcelaDaApi(2, { numeroParcela: 2, totalParcelas: 2, status: 'PARCIAL', saldo: 80.5 }),
    ];
    falha = {};
    fetchMock = mockFetch();
    fetchMock.mockImplementation(responder);
  });

  it('should announce loading without zeros or empty message', () => {
    falha = { lista: nunca, resumo: nunca };

    renderInicio();

    expect(screen.getByRole('header', { name: 'Pagamentos pendentes' })).toBeTruthy();
    expect(screen.getByText('Carregando pagamentos…')).toBeTruthy();
    expect(
      screen.getAllByTestId('payments-skeleton', { includeHiddenElements: true }),
    ).toHaveLength(4);
    expect(screen.queryByText(/R\$|Não há valores|parcela/)).toBeNull();
    expect(anunciar).toHaveBeenCalledWith('Carregando pagamentos…');
  });

  it('should show the totals of the API, without adding the rows, in the API order', async () => {
    falha.resumo = () =>
      fakeResponse(200, { totalAReceber: 9999, totalEmAtraso: 7, quantidadeEmAberto: 45 });

    renderInicio();

    expect(await screen.findByText('R$ 9.999,00')).toBeTruthy();
    expect(screen.getByText('R$ 7,00')).toBeTruthy();
    expect(screen.getByText('45 parcelas')).toBeTruthy();
    expect(ids()).toEqual([1, 2]);
    expect(screen.getByText('OS #0101 · vence 01/10/2026')).toBeTruthy();
    expect(screen.getByText('OS #0102 · 2/2 · vence 05/11/2026')).toBeTruthy();
  });

  it('should say there is nothing pending, without error, even if the totals fail', async () => {
    parcelas = [];
    falha.resumo = semRede;

    renderInicio();

    expect(await screen.findByText('Não há valores pendentes')).toBeTruthy();
    expect(screen.getByText('0 parcelas')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Tentar novamente/ })).toBeNull();
    expect(anunciar).toHaveBeenCalledWith(
      'Não há valores pendentes. Quando houver parcelas a receber, elas aparecem aqui.',
    );
  });

  it('should keep the Garagem working and retry only the list when it fails', async () => {
    falha.lista = semRede;
    renderInicio();
    const tentar = await screen.findByRole('button', { name: TENTAR_LISTA });
    expect(screen.getByRole('button', { name: 'Vaga 01, livre. Ocupar.' })).toBeTruthy();
    expect(screen.getByText('R$ 1.330,50')).toBeTruthy();
    expect(anunciar).toHaveBeenCalledWith(
      'Não foi possível carregar os pagamentos. Verifique a internet da oficina e tente de novo.',
    );

    falha.lista = undefined;
    fetchMock.mockClear();
    fireEvent.press(tentar);

    expect(await screen.findByText('Marina Exemplo 1')).toBeTruthy();
    expect(chamadas()).toEqual(['/parcelas?page=0&size=20']);
    expect(anunciar).toHaveBeenCalledWith('Pagamentos carregados.');
    expect(focar).toHaveBeenCalledWith(42);
  });

  it('should list the rows without computing totals when only the summary fails', async () => {
    falha.resumo = semRede;
    renderInicio();
    const tentar = await screen.findByRole('button', { name: TENTAR_TOTAIS });
    expect(screen.getByText('Não foi possível carregar os totais')).toBeTruthy();
    expect(screen.queryByText('Total a receber')).toBeNull();
    expect(screen.getByText('2 parcelas')).toBeTruthy();
    expect(ids()).toEqual([1, 2]);

    falha.resumo = undefined;
    fetchMock.mockClear();
    fireEvent.press(tentar);

    expect(await screen.findByText('R$ 1.330,50')).toBeTruthy();
    expect(chamadas()).toEqual(['/parcelas/resumo']);
    expect(anunciar).toHaveBeenCalledWith('Pagamentos carregados.');
  });

  it('should show a single card and redo both calls when both fail', async () => {
    falha = { lista: semRede, resumo: semRede };
    renderInicio();
    const tentar = await screen.findByRole('button', { name: TENTAR_LISTA });
    expect(screen.getAllByTestId('payments-load-error')).toHaveLength(1);
    expect(screen.queryByText(/parcelas?$/)).toBeNull();

    falha = {};
    fireEvent.press(tentar);

    expect(await screen.findByText('R$ 1.330,50')).toBeTruthy();
    expect(screen.getByText('Marina Exemplo 1')).toBeTruthy();
    expect(anunciar).toHaveBeenCalledWith('Pagamentos carregados.');
  });

  it('should show the payments when only the Garagem fails', async () => {
    falha.vagas = semRede;

    renderInicio();

    expect(await screen.findByText('Marina Exemplo 1')).toBeTruthy();
    expect(screen.getByText('Não foi possível carregar as vagas')).toBeTruthy();
    expect(screen.queryByRole('button', { name: TENTAR_LISTA })).toBeNull();
  });

  it('should bring every page on scroll, keeping the quantity from the start', async () => {
    parcelas = Array.from({ length: 45 }, (_, i) => parcelaDaApi(i + 1));
    renderInicio();
    expect(await screen.findByText('45 parcelas')).toBeTruthy();
    expect(ids()).toHaveLength(20);

    fimDaLista();
    await waitFor(() => expect(ids()).toHaveLength(40));
    fimDaLista();
    await waitFor(() => expect(ids()).toHaveLength(45));
    fimDaLista();

    expect(ids()).toEqual(parcelas.map((parcela) => parcela.id));
    expect(chamadas().filter((url) => url.includes('page='))).toHaveLength(3);
    expect(screen.getByText('45 parcelas')).toBeTruthy();
  });

  it('should keep the rows and repeat only the failed page from the footer button', async () => {
    parcelas = Array.from({ length: 25 }, (_, i) => parcelaDaApi(i + 1));
    renderInicio();
    await screen.findByText('25 parcelas');
    falha.lista = semRede;
    fimDaLista();
    await waitFor(() => expect(lista().props.ListFooterComponent.props.failed).toBe(true));
    expect(ids()).toHaveLength(20);

    fetchMock.mockClear();
    fimDaLista();
    expect(chamadas()).toEqual([]);

    falha.lista = undefined;
    // O rodapé só é desenhado perto dele; aciona o botão pela propriedade.
    act(() => lista().props.ListFooterComponent.props.onRetry());

    await waitFor(() => expect(ids()).toHaveLength(25));
    expect(chamadas()).toEqual(['/parcelas?page=1&size=20']);
    expect(screen.queryByRole('button', { name: TENTAR_MAIS })).toBeNull();
  });

  it('should update totals and rows, dropping the paid one, when the tab gets focus', async () => {
    renderInicio();
    await screen.findByText('R$ 1.330,50');
    parcelas = [parcelaDaApi(2, { status: 'PARCIAL', saldo: 30 })];

    voltarAoInicio();

    await waitFor(() => expect(screen.getByText('1 parcela')).toBeTruthy());
    expect(screen.queryByText('Marina Exemplo 1')).toBeNull();
    expect(screen.getAllByText('R$ 30,00')).toHaveLength(2);
    expect(screen.getByText('Parcial')).toBeTruthy();
  });

  it('should keep the data and warn when the reload on focus fails', async () => {
    renderInicio();
    await screen.findByText('R$ 1.330,50');
    falha = { lista: semRede, resumo: semRede };

    voltarAoInicio();

    expect(await screen.findByText('Não foi possível atualizar os pagamentos.')).toBeTruthy();
    expect(screen.getByText('Marina Exemplo 1')).toBeTruthy();
    expect(screen.getByText('R$ 1.330,50')).toBeTruthy();
  });

  it('should reload Garagem and payments on pull, with the spinner only then', async () => {
    renderInicio();
    await screen.findByText('R$ 1.330,50');
    falha = { vagas: nunca, lista: nunca, resumo: nunca };
    voltarAoInicio();
    expect(lista().props.refreshing).toBe(false);
    fetchMock.mockClear();

    act(() => lista().props.onRefresh?.());

    expect(lista().props.refreshing).toBe(true);
    expect([...chamadas()].sort()).toEqual([
      '/parcelas/resumo',
      '/parcelas?page=0&size=20',
      '/vagas',
    ]);
  });

  it('should end the session without showing name or value when the API answers 401', async () => {
    falha = { lista: () => fakeResponse(401, {}), resumo: () => fakeResponse(401, {}) };

    renderInicio();

    await waitFor(() => expect(tratarSessaoExpirada).toHaveBeenCalled());
    expect(screen.queryByText(/Marina|R\$/)).toBeNull();
  });

  it('should not store nor log client names or amounts, even on failures', async () => {
    const gravar = jest.spyOn(SecureStore, 'setItemAsync');
    const logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map((nivel) =>
      jest.spyOn(console, nivel),
    );
    renderInicio();
    await screen.findByText('R$ 1.330,50');
    falha = { lista: semRede, resumo: () => fakeResponse(500, {}) };
    voltarAoInicio();
    await screen.findByText('Não foi possível atualizar os pagamentos.');

    expect(gravar).not.toHaveBeenCalled();
    expect(JSON.stringify(logs.map((log) => log.mock.calls))).not.toMatch(/Marina|1250|1330/);
    logs.forEach((log) => log.mockRestore());
  });
});
