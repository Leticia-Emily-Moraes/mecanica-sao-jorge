import { act, render, screen, waitFor } from '@testing-library/react-native';
import { useFocusEffect } from 'expo-router';
import { AccessibilityInfo, FlatList } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAuth } from '@/hooks/use-auth';
import type { Parcela } from '@/services/parcelas-types';
import { parcelaDaApi, respostaDeParcelas } from '@/test-utils/fake-parcelas';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import InicioScreen from './home-screen';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@/hooks/use-auth');
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useFocusEffect: jest.fn(),
}));

const METRICAS = {
  frame: { x: 0, y: 0, width: 360, height: 740 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};
const semRede = (): Promise<Response> => Promise.reject(new TypeError('Network request failed'));

describe('InicioScreen: bordas de Pagamentos pendentes', () => {
  let parcelas: readonly Parcela[];
  let interceptar: (url: string) => Promise<Response> | Response | undefined;
  let focos: Set<Parameters<typeof useFocusEffect>[0]>;
  let fetchMock: jest.Mock;

  const lista = () => screen.UNSAFE_getByType(FlatList<Parcela>);
  const ids = (): number[] =>
    (lista().props.data as readonly Parcela[]).map((parcela) => parcela.id);
  const rodape = () =>
    lista().props.ListFooterComponent as unknown as {
      props: { failed: boolean; loading: boolean; onRetry: () => void };
    };
  const fim = (): void => {
    act(() => lista().props.onEndReached?.({ distanceFromEnd: 0 }));
  };
  const voltar = (): void => {
    act(() => focos.forEach((efeito) => void efeito()));
    act(() => focos.forEach((efeito) => void efeito()));
  };
  const abrir = (): void => {
    render(
      <SafeAreaProvider initialMetrics={METRICAS}>
        <InicioScreen />
      </SafeAreaProvider>,
    );
  };

  /** Segura a resposta de um endereço até `soltar` ser chamado. */
  function segurar(trecho: string): () => Promise<void> {
    const presas: (() => void)[] = [];
    interceptar = (url) => {
      if (!url.includes(trecho)) {
        return undefined;
      }
      const resposta = respostaDeParcelas(url, parcelas);
      return new Promise<Response>((resolve) => presas.push(() => resolve(resposta)));
    };
    return async () => {
      interceptar = () => undefined;
      await act(async () => presas.forEach((soltar) => soltar()));
    };
  }

  beforeEach(() => {
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
    focos = new Set();
    jest.mocked(useFocusEffect).mockImplementation((efeito) => {
      focos.add(efeito);
    });
    parcelas = Array.from({ length: 45 }, (_, i) => parcelaDaApi(i + 1));
    interceptar = () => undefined;
    fetchMock = mockFetch();
    fetchMock.mockImplementation((url: string) => {
      if (url.endsWith('/vagas')) {
        return Promise.resolve(fakeResponse(200, []));
      }
      return interceptar(url) ?? Promise.resolve(respostaDeParcelas(url, parcelas));
    });
  });

  it('should not repeat a row when a new installment shifts the next page', async () => {
    abrir();
    await screen.findByText('45 parcelas');
    parcelas = [parcelaDaApi(99), ...parcelas];

    fim();
    await waitFor(() => expect(ids()).toHaveLength(39));

    expect(new Set(ids()).size).toBe(ids().length);
  });

  it('should skip one row until the next reload when one is paid between pages', async () => {
    abrir();
    await screen.findByText('45 parcelas');
    parcelas = parcelas.slice(1);

    fim();
    await waitFor(() => expect(ids()).toHaveLength(40));
    // Limite conhecido da paginação por deslocamento: a 21ª fica de fora.
    expect(ids()).not.toContain(21);

    voltar();
    await waitFor(() => expect(ids()).toHaveLength(20));
    expect(ids()).toContain(21);
    expect(ids()).not.toContain(1);
  });

  it('should discard the late next page when the tab is focused during its load', async () => {
    abrir();
    await screen.findByText('45 parcelas');
    const soltar = segurar('page=1');
    fim();
    expect(rodape().props.loading).toBe(true);

    voltar();
    await waitFor(() => expect(rodape().props.loading).toBe(false));
    await soltar();

    expect(ids()).toEqual(parcelas.slice(0, 20).map((parcela) => parcela.id));
    fim();
    await waitFor(() => expect(ids()).toHaveLength(40));
  });

  it('should end with the data of the first load when focused while it is pending', async () => {
    const soltar = segurar('/parcelas');
    abrir();

    voltar();
    await soltar();

    expect(await screen.findByText('45 parcelas')).toBeTruthy();
    expect(ids()).toHaveLength(20);
    expect(screen.queryByText('Carregando pagamentos…')).toBeNull();
  });

  it('should keep only the newest answer when focused again during a reload', async () => {
    abrir();
    await screen.findByText('45 parcelas');
    const soltar = segurar('/parcelas');
    voltar();

    interceptar = () => undefined;
    parcelas = [parcelaDaApi(7, { saldo: 12 })];
    voltar();
    await waitFor(() => expect(ids()).toEqual([7]));
    await soltar();

    expect(ids()).toEqual([7]);
    expect(screen.getByText('1 parcela')).toBeTruthy();
  });

  it('should keep the old quantity and warn when only the summary fails to reload', async () => {
    abrir();
    await screen.findByText('45 parcelas');
    parcelas = [parcelaDaApi(1)];
    interceptar = (url) => (url.endsWith('/resumo') ? semRede() : undefined);

    voltar();

    expect(await screen.findByText('Não foi possível atualizar os pagamentos.')).toBeTruthy();
    // Comportamento atual: o título vem do resumo antigo, a lista já é a nova.
    expect(screen.getByText('45 parcelas')).toBeTruthy();
    expect(ids()).toEqual([1]);
  });

  it('should offer the same page again when the retry also fails', async () => {
    abrir();
    await screen.findByText('45 parcelas');
    interceptar = (url) => (url.includes('page=1') ? semRede() : undefined);
    fim();
    await waitFor(() => expect(rodape().props.failed).toBe(true));
    fetchMock.mockClear();

    act(() => rodape().props.onRetry());
    await waitFor(() => expect(rodape().props.failed).toBe(true));

    expect(fetchMock.mock.calls.map(([url]) => String(url).replace(/^.*\?/, ''))).toEqual([
      'page=1&size=20',
    ]);
    expect(ids()).toHaveLength(20);
  });

  it('should offer to retry, keeping the session, when the list answers 403', async () => {
    const tratarSessaoExpirada = jest.fn(async () => undefined);
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada,
    } as unknown as ReturnType<typeof useAuth>);
    interceptar = (url) =>
      url.includes('page=0') ? fakeResponse(403, { mensagem: 'Marina Exemplo 1' }) : undefined;

    abrir();

    expect(
      await screen.findByRole('button', { name: 'Tentar novamente, carregar os pagamentos' }),
    ).toBeTruthy();
    expect(screen.queryByText(/Marina/)).toBeNull();
    expect(tratarSessaoExpirada).not.toHaveBeenCalled();
  });

  it('should announce only the loading when the retried next page succeeds', async () => {
    const anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    abrir();
    await screen.findByText('45 parcelas');
    interceptar = (url) => (url.includes('page=1') ? semRede() : undefined);
    fim();
    await waitFor(() => expect(rodape().props.failed).toBe(true));
    interceptar = () => undefined;
    anunciar.mockClear();

    act(() => rodape().props.onRetry());
    await waitFor(() => expect(ids()).toHaveLength(40));

    // Comportamento atual: a chegada das linhas não é anunciada (achado de QA).
    expect(anunciar.mock.calls).toEqual([['Carregando mais parcelas…']]);
    anunciar.mockRestore();
  });

  it('should read each status as text and show the fraction only for split orders', async () => {
    parcelas = [
      parcelaDaApi(1, { status: 'ATRASADO' }),
      parcelaDaApi(2, { status: 'PARCIAL', numeroParcela: 2, totalParcelas: 2 }),
      parcelaDaApi(3, { status: 'PENDENTE', numeroParcela: 1, totalParcelas: 2 }),
    ];

    abrir();

    expect(await screen.findByText('Atrasado')).toBeTruthy();
    expect(screen.getByText('Parcial')).toBeTruthy();
    expect(screen.getByText('Pendente')).toBeTruthy();
    expect(screen.queryByText(/1\/1/)).toBeNull();
    expect(screen.getByText('OS #0102 · 2/2 · vence 05/11/2026')).toBeTruthy();
    expect(screen.getByText('OS #0103 · 1/2 · vence 05/11/2026')).toBeTruthy();
    const linha = screen.getByLabelText(/^Marina Exemplo 2, /);
    expect(linha.props.accessibilityLabel).toMatch(
      /^Marina Exemplo 2, ordem de serviço 0102, parcela 2 de 2, vence em 5 de novembro de 2026, R\$\s350,00, Parcial\.$/,
    );
    expect(linha.props.accessibilityRole).toBeUndefined();
    expect(linha.props.onPress).toBeUndefined();
    expect(screen.queryByRole('button', { name: /Marina/ })).toBeNull();
  });

  it('should keep the calendar day on the edges of month and year', async () => {
    parcelas = [
      parcelaDaApi(1, { vencimento: '2027-01-01' }),
      parcelaDaApi(2, { vencimento: '2026-12-31' }),
      parcelaDaApi(3, { vencimento: '2028-02-29' }),
    ];

    abrir();

    expect(await screen.findByText('OS #0101 · vence 01/01/2027')).toBeTruthy();
    expect(screen.getByText('OS #0102 · vence 31/12/2026')).toBeTruthy();
    expect(screen.getByText('OS #0103 · vence 29/02/2028')).toBeTruthy();
  });

  it.each([
    ['the next page fails', () => fakeResponse(500, { mensagem: 'Marina Exemplo 21 R$ 350' })],
    [
      'the next page is malformed',
      () => fakeResponse(200, { itens: [{ clienteNome: 'Marina Exemplo 21', saldo: 'x' }] }),
    ],
  ])('should not log nor echo names or amounts when %s', async (_caso, resposta) => {
    const logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map((nivel) =>
      jest.spyOn(console, nivel),
    );
    abrir();
    await screen.findByText('45 parcelas');
    interceptar = (url) => (url.includes('page=1') ? resposta() : undefined);

    fim();
    await waitFor(() => expect(rodape().props.failed).toBe(true));

    expect(JSON.stringify(logs.map((log) => log.mock.calls))).not.toMatch(/Marina|350/);
    expect(screen.queryByText(/Marina Exemplo 21/)).toBeNull();
    logs.forEach((log) => log.mockRestore());
  });
});
