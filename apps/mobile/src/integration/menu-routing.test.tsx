import { act, fireEvent, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter, screen, waitFor } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';
import { AccessibilityInfo } from 'react-native';

import { t } from '@/i18n/strings';
import { fakePageOfParcels, fakeParcel } from '@/test-utils/fake-parcel';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import RootLayout from '../../app/_layout';
import IndexScreen from '../../app/index';
import LoginScreen from '../../app/login';
import PerfilScreen from '../../app/perfil';
import MenuLayout from '../../app/(menu)/_layout';
import InicioScreen from '../../app/(menu)/inicio';
import CatalogoLayout from '../../app/(menu)/catalogo/_layout';
import CatalogoRoute from '../../app/(menu)/catalogo/index';
import NovoServicoRoute from '../../app/(menu)/catalogo/servicos/novo';
import ClientesLayout from '../../app/(menu)/clientes/_layout';
import ClientesRoute from '../../app/(menu)/clientes/index';
import NovoClienteRoute from '../../app/(menu)/clientes/novo';
import HistoricoEstoqueRoute from '../../app/(menu)/catalogo/pecas/[pecaId]/historico';
import ClienteDetalheRoute from '../../app/(menu)/clientes/[clienteId]/index';
import VeiculoDetalheRoute from '../../app/(menu)/clientes/veiculos/[veiculoId]/index';
import OrdemDetalheRoute from '../../app/(menu)/ordens-servico/[ordemId]/index';
import OrdensLayout from '../../app/(menu)/ordens-servico/_layout';
import OrdensRoute from '../../app/(menu)/ordens-servico/index';
import NovaOrdemRoute from '../../app/(menu)/ordens-servico/nova';
import FinanceiroLayout from '../../app/(menu)/financeiro/_layout';
import FinanceiroRoute from '../../app/(menu)/financeiro/index';
import LancamentoRoute from '../../app/(menu)/financeiro/lancamentos/[lancamentoId]';
import NovoLancamentoRoute from '../../app/(menu)/financeiro/lancamentos/novo';

/**
 * Integração real do Expo Router (sem mockar `expo-router`): confirma que a
 * rota `/inicio`, dentro do grupo `(menu)`, é servida pelo layout da tab bar,
 * que o Perfil é uma tela própria fora do grupo (sem tab bar) alcançada pelo
 * botão de usuário do cabeçalho, e que a guarda de sessão cobre as duas rotas.
 * Cobre US-MENU-08 e o grafo pós-login da F41 (US-PAR-03 B e US-PAR-18) ao
 * nível de configuração de rota, não só de unidade com `useRouter` mockado.
 */
const CONTEXTO_APP = {
  _layout: RootLayout,
  index: IndexScreen,
  login: LoginScreen,
  perfil: PerfilScreen,
  '(menu)/_layout': MenuLayout,
  '(menu)/inicio': InicioScreen,
  '(menu)/ordens-servico/_layout': OrdensLayout,
  '(menu)/ordens-servico/index': OrdensRoute,
  '(menu)/ordens-servico/nova': NovaOrdemRoute,
  '(menu)/clientes/_layout': ClientesLayout,
  '(menu)/clientes/index': ClientesRoute,
  '(menu)/clientes/novo': NovoClienteRoute,
  '(menu)/catalogo/_layout': CatalogoLayout,
  '(menu)/catalogo/index': CatalogoRoute,
  '(menu)/catalogo/servicos/novo': NovoServicoRoute,
  '(menu)/catalogo/pecas/[pecaId]/historico': HistoricoEstoqueRoute,
  '(menu)/clientes/[clienteId]/index': ClienteDetalheRoute,
  '(menu)/clientes/veiculos/[veiculoId]/index': VeiculoDetalheRoute,
  '(menu)/ordens-servico/[ordemId]/index': OrdemDetalheRoute,
  '(menu)/financeiro/_layout': FinanceiroLayout,
  '(menu)/financeiro/index': FinanceiroRoute,
  '(menu)/financeiro/lancamentos/[lancamentoId]': LancamentoRoute,
  '(menu)/financeiro/lancamentos/novo': NovoLancamentoRoute,
};

const secureStoreMock = SecureStore as unknown as { __limparArmazenamentoDeTeste: () => void };

const USUARIO_FICTICIO = {
  id: 1,
  nome: 'Ana Beatriz Souza',
  email: 'ana.souza@exemplo-ficticio.com.br',
  perfil: 'ADMIN',
};

async function guardarSessao(): Promise<void> {
  await SecureStore.setItemAsync('mecanicaSaoJorge.auth.token', 'token-existente');
  await SecureStore.setItemAsync('mecanicaSaoJorge.auth.usuario', JSON.stringify(USUARIO_FICTICIO));
}

const PAGINA_VAZIA = { itens: [], pagina: 0, tamanho: 20, totalItens: 0, totalPaginas: 0 };

// `getPathname` vem do retorno de `renderRouter`, não do `screen` da biblioteca.
let app: ReturnType<typeof renderRouter>;

function renderApp(initialUrl: string): void {
  app = renderRouter(CONTEXTO_APP, { initialUrl });
}

// O Catálogo também usa o papel `tab` nas seções: as asserções olham só a barra.
function tabBar(): ReturnType<typeof within> {
  return within(screen.getByTestId('menu-tab-bar'));
}

function pressTab(name: string): void {
  fireEvent.press(tabBar().getByRole('tab', { name }));
}

function expectOnlySelected(name: string): void {
  expect(tabBar().getAllByRole('tab', { selected: true })).toHaveLength(1);
  expect(tabBar().getByRole('tab', { selected: true, name })).toBeTruthy();
}

async function openWithSession(initialUrl = '/'): Promise<void> {
  await guardarSessao();
  renderApp(initialUrl);
  await waitFor(() => expect(screen.getByTestId('menu-tab-bar')).toBeTruthy());
}

describe('Roteamento real do menu principal (F33 + F41 + F47)', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    secureStoreMock.__limparArmazenamentoDeTeste();
    fetchMock = mockFetch();
    fetchMock.mockResolvedValue(fakeResponse(200, PAGINA_VAZIA));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should land on the start screen with 5 tabs and only Início selected when a session exists (US-INI-NAV-01)', async () => {
    await guardarSessao();

    renderApp('/');

    await waitFor(() => expect(screen.getByRole('header', { name: 'Início' })).toBeTruthy());
    const names = screen.getAllByRole('tab').map((tab) => tab.props.accessibilityLabel as string);
    expect(names).toEqual(['Início', 'Ordens', 'Clientes', 'Catálogo', 'Financeiro']);
    expectOnlySelected('Início');
    expect(screen.getByRole('button', { name: 'Perfil' })).toBeTruthy();
  });

  it('should open the Perfil without a tab bar from the header user button and come back with the arrow (US-PAR-03 B)', async () => {
    await guardarSessao();
    renderApp('/');
    await waitFor(() => expect(screen.getByRole('header', { name: 'Início' })).toBeTruthy());

    fireEvent.press(screen.getByRole('button', { name: 'Perfil' }));

    await waitFor(() => expect(screen.getByText('Ana Beatriz Souza')).toBeTruthy());
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeTruthy();
    expect(screen.queryAllByRole('tab')).toHaveLength(0);

    fireEvent.press(screen.getByRole('button', { name: 'Voltar' }));

    await waitFor(() => expect(screen.getByRole('header', { name: 'Início' })).toBeTruthy());
    expect(screen.getAllByRole('tab')).toHaveLength(5);
  });

  it('should redirect a deep link straight into /inicio to /login when there is no session (US-MENU-08)', async () => {
    renderApp('/inicio');

    await waitFor(() =>
      expect(screen.getByRole('header', { name: 'MECÂNICA SÃO JORGE' })).toBeTruthy(),
    );
    expect(screen.queryAllByRole('tab')).toHaveLength(0);
  });

  it('should redirect a deep link to /perfil to /login when there is no session (US-MENU-08)', async () => {
    renderApp('/perfil');

    await waitFor(() =>
      expect(screen.getByRole('header', { name: 'MECÂNICA SÃO JORGE' })).toBeTruthy(),
    );
    expect(screen.queryByText('Ana Beatriz Souza')).toBeNull();
  });

  it('should serve the manual entry form, without tab bar, at /financeiro/lancamentos/novo', async () => {
    await guardarSessao();

    renderApp('/financeiro/lancamentos/novo');

    await waitFor(() =>
      expect(screen.getByRole('header', { name: 'Novo lançamento' })).toBeTruthy(),
    );
    expect(screen.queryByTestId('menu-tab-bar')).toBeNull();
  });

  it('should go from the client list back to Início (US-INI-NAV-02)', async () => {
    await openWithSession('/clientes');
    expectOnlySelected('Clientes');

    pressTab('Início');

    await waitFor(() => expect(app.getPathname()).toBe('/inicio'));
    expectOnlySelected('Início');
  });

  it.each([
    ['Ordens', '/ordens-servico', 'Ordens de Serviço'],
    ['Clientes', '/clientes', 'Clientes'],
    ['Catálogo', '/catalogo', 'Catálogo'],
    ['Financeiro', '/financeiro', 'Financeiro'],
  ])(
    'should open %s from Início and select only it (US-INI-NAV-11/12)',
    async (tab, path, title) => {
      await openWithSession();

      pressTab(tab);

      await waitFor(() => expect(app.getPathname()).toBe(path));
      expect(screen.getByRole('header', { name: title })).toBeTruthy();
      expectOnlySelected(tab);
    },
  );

  it.each(['/ordens-servico/nova', '/catalogo/servicos/novo', '/clientes/novo'])(
    'should hide the tab bar on the internal screen %s (US-INI-NAV-04)',
    async (path) => {
      await guardarSessao();

      renderApp(path);

      await waitFor(() => expect(app.getPathname()).toBe(path));
      await waitFor(() =>
        expect(
          screen.getAllByRole('button', { name: /Voltar|Cancelar|Fechar/ }).length,
        ).toBeGreaterThan(0),
      );
      expect(screen.queryByTestId('menu-tab-bar')).toBeNull();
    },
  );

  it.each([
    '/ordens-servico/1',
    '/clientes/1',
    '/clientes/veiculos/1',
    '/catalogo/pecas/1/historico',
  ])('should hide the tab bar on the detail screen %s (US-INI-NAV-04)', async (path) => {
    await guardarSessao();
    // O detalhe não precisa de dados aqui: o 404 leva ao estado da própria tela.
    fetchMock.mockResolvedValue(fakeResponse(404, {}));

    renderApp(path);

    await waitFor(() =>
      expect(screen.getAllByRole('button', { name: /^Voltar/ }).length).toBeGreaterThan(0),
    );
    expect(app.getPathname()).toBe(path);
    expect(screen.queryByTestId('menu-tab-bar')).toBeNull();
  });

  it('should not stack a screen when Clientes is pressed again (US-INI-NAV-08)', async () => {
    await openWithSession();
    pressTab('Clientes');
    await waitFor(() => expect(app.getPathname()).toBe('/clientes'));

    pressTab('Clientes');
    router.back();

    await waitFor(() => expect(app.getPathname()).toBe('/inicio'));
  });

  it.each(['/ordens-servico', '/catalogo'])(
    'should redirect a deep link to %s to /login without bar or content (US-INI-NAV-05)',
    async (path) => {
      renderApp(path);

      await waitFor(() => expect(app.getPathname()).toBe('/login'));
      expect(screen.queryByTestId('menu-tab-bar')).toBeNull();
      expect(screen.queryByRole('header', { name: /Ordens de Serviço|Catálogo/ })).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it.each(['/inicio', '/ordens-servico', '/clientes', '/catalogo'])(
    'should send an expired session on %s to /login without bar or API call (US-INI-NAV-05)',
    async (path) => {
      // Payload fictício `{"exp":1}`: venceu em 1970.
      await SecureStore.setItemAsync('mecanicaSaoJorge.auth.token', 'a.eyJleHAiOjF9.b');
      await SecureStore.setItemAsync(
        'mecanicaSaoJorge.auth.usuario',
        JSON.stringify(USUARIO_FICTICIO),
      );

      renderApp(path);

      await waitFor(() => expect(app.getPathname()).toBe('/login'));
      expect(screen.queryByTestId('menu-tab-bar')).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(await SecureStore.getItemAsync('mecanicaSaoJorge.auth.token')).toBeNull();
    },
  );

  it.each([
    ['Ordens', '/ordens-servico'],
    ['Catálogo', '/catalogo'],
  ])(
    'should drop the session and the bar when the API rejects the token on %s (US-INI-NAV-05)',
    async (tab) => {
      await openWithSession();
      fetchMock.mockResolvedValue(fakeResponse(401, {}));

      pressTab(tab);

      await waitFor(() => expect(app.getPathname()).toBe('/login'));
      expect(screen.queryByTestId('menu-tab-bar')).toBeNull();
      expect(await SecureStore.getItemAsync('mecanicaSaoJorge.auth.token')).toBeNull();
    },
  );

  it('should erase the token and hide financial data on a 401 in Financeiro (F43)', async () => {
    await openWithSession();
    fetchMock.mockResolvedValue(fakeResponse(200, fakePageOfParcels([fakeParcel()])));
    pressTab('Financeiro');
    expect(await screen.findByRole('button', { name: /^Registrar pagamento/ })).toBeTruthy();
    fetchMock.mockResolvedValue(fakeResponse(401, {}));

    fireEvent.press(screen.getByText('Pagas'));

    await waitFor(() => expect(app.getPathname()).toBe('/login'));
    expect(screen.getByText('Sua sessão expirou. Faça login novamente.')).toBeTruthy();
    expect(await SecureStore.getItemAsync('mecanicaSaoJorge.auth.token')).toBeNull();
    expect(screen.queryByText(/R\$/)).toBeNull();
    expect(screen.queryByText(fakeParcel().clienteNome, { exact: false })).toBeNull();
  });

  it('should keep only Início behind the current tab after switching tabs', async () => {
    await openWithSession();

    for (const [tab, path] of [
      ['Ordens', '/ordens-servico'],
      ['Clientes', '/clientes'],
      ['Catálogo', '/catalogo'],
    ] as const) {
      pressTab(tab);
      await waitFor(() => expect(app.getPathname()).toBe(path));
    }
    router.back();

    await waitFor(() => expect(app.getPathname()).toBe('/inicio'));
    expect(router.canGoBack()).toBe(false);
  });

  it('should leave nothing to go back to after returning to Início by the bar', async () => {
    await openWithSession();
    pressTab('Ordens');
    await waitFor(() => expect(app.getPathname()).toBe('/ordens-servico'));

    pressTab('Início');

    await waitFor(() => expect(app.getPathname()).toBe('/inicio'));
    expect(router.canGoBack()).toBe(false);
  });

  it.each([
    ['Ordens', '/ordens-servico'],
    ['Catálogo', '/catalogo'],
  ])('should not stack a screen when %s is pressed again (US-INI-NAV-08)', async (tab, path) => {
    await openWithSession();
    pressTab(tab);
    await waitFor(() => expect(app.getPathname()).toBe(path));

    pressTab(tab);
    router.back();

    // Um único voltar já chega ao Início: o segundo toque não empilhou nada.
    await waitFor(() => expect(app.getPathname()).toBe('/inicio'));
  });

  it('should not stack a screen when Início is pressed on Início (US-INI-NAV-08)', async () => {
    await openWithSession();

    pressTab('Início');

    expect(app.getPathname()).toBe('/inicio');
    expect(router.canGoBack()).toBe(false);
  });

  it.each([
    ['the same tab', 'Ordens', 'Ordens', '/ordens-servico'],
    ['two different tabs', 'Ordens', 'Catálogo', '/ordens-servico'],
  ])(
    'should open a single screen when %s are tapped before the redraw (US-INI-NAV-08)',
    async (_case, first, second, path) => {
      await openWithSession();
      const firstTab = tabBar().getByRole('tab', { name: first });
      const secondTab = tabBar().getByRole('tab', { name: second });

      act(() => {
        fireEvent.press(firstTab);
        fireEvent.press(secondTab);
      });
      await waitFor(() => expect(app.getPathname()).toBe(path));
      act(() => router.back());

      await waitFor(() => expect(app.getPathname()).toBe('/inicio'));
      expect(router.canGoBack()).toBe(false);

      // A trava é solta quando a rota muda: a aba volta a responder.
      pressTab(first);
      await waitFor(() => expect(app.getPathname()).toBe(path));
    },
  );

  it('should have nothing to go back to after signing in (US-INI-NAV-09)', async () => {
    fetchMock.mockResolvedValueOnce(
      fakeResponse(200, {
        token: 'token-ficticio',
        tipo: 'Bearer',
        expiraEm: '2030-01-01T00:00:00Z',
        usuario: USUARIO_FICTICIO,
      }),
    );
    renderApp('/');
    fireEvent.changeText(await screen.findByLabelText('Usuário'), USUARIO_FICTICIO.email);
    fireEvent.changeText(screen.getByLabelText('Senha'), 'senha-ficticia');

    fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(app.getPathname()).toBe('/inicio'));
    expectOnlySelected('Início');
    expect(router.canGoBack()).toBe(false);
  });

  // Achado B3: sem Início no histórico, o voltar sai do app em vez de ir ao Login.
  it('should have no login to go back to when cold started by deep link on /clientes (US-INI-NAV-09)', async () => {
    await openWithSession('/clientes');

    expect(app.getPathname()).toBe('/clientes');
    expectOnlySelected('Clientes');
    expect(router.canGoBack()).toBe(false);
  });

  it.each([
    ['Ordens', '/ordens-servico'],
    ['Catálogo', '/catalogo'],
  ])(
    'should show and announce the error of %s and keep the bar usable (US-INI-NAV-13)',
    async (tab, path) => {
      const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
      fetchMock.mockRejectedValue(new TypeError('Network request failed'));
      await openWithSession();

      pressTab(tab);

      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy(),
      );
      expect(app.getPathname()).toBe(path);
      expect(announce).toHaveBeenCalledWith(expect.stringMatching(/internet/));

      pressTab('Início');
      await waitFor(() => expect(app.getPathname()).toBe('/inicio'));
    },
  );

  async function storeTokenSession(token: string): Promise<void> {
    await SecureStore.setItemAsync('mecanicaSaoJorge.auth.token', token);
    await SecureStore.setItemAsync(
      'mecanicaSaoJorge.auth.usuario',
      JSON.stringify(USUARIO_FICTICIO),
    );
  }

  // Payloads fictícios: `{"exp":4102444800}` vence em 2100; `{"exp":1}` venceu em 1970.
  const VALID_TOKEN = 'a.eyJleHAiOjQxMDI0NDQ4MDB9.b';
  const EXPIRED_TOKEN = 'a.eyJleHAiOjF9.b';

  it('should resume on Início when the stored token has not expired (US-INI-NAV-01)', async () => {
    await storeTokenSession(VALID_TOKEN);

    renderApp('/');

    await waitFor(() => expect(app.getPathname()).toBe('/inicio'));
    expectOnlySelected('Início');
  });

  it.each(['/', '/ordens-servico/nova', '/clientes/1'])(
    'should warn about the expired session when %s is opened with an expired token (US-INI-NAV-05)',
    async (path) => {
      await storeTokenSession(EXPIRED_TOKEN);

      renderApp(path);

      await waitFor(() =>
        expect(screen.getByText('Sua sessão expirou. Faça login novamente.')).toBeTruthy(),
      );
      expect(app.getPathname()).toBe('/login');
      expect(screen.queryByTestId('menu-tab-bar')).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('should show neither bar nor content when the expired token cannot be deleted', async () => {
    await storeTokenSession(EXPIRED_TOKEN);
    jest.spyOn(SecureStore, 'deleteItemAsync').mockRejectedValue(new Error('cofre indisponível'));

    renderApp('/ordens-servico');

    await waitFor(() => expect(app.getPathname()).toBe('/login'));
    expect(screen.queryByTestId('menu-tab-bar')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['Ordens', 503],
    ['Catálogo', 503],
    ['Ordens', 500],
    ['Catálogo', 500],
  ])(
    'should recover %s on retry when the API first answers %i (US-INI-NAV-13)',
    async (tab, status) => {
      fetchMock.mockResolvedValue(fakeResponse(status, {}));
      await openWithSession();
      pressTab(tab);
      const retry = await screen.findByRole('button', { name: 'Tentar novamente' });
      fetchMock.mockClear();
      fetchMock.mockResolvedValue(fakeResponse(200, PAGINA_VAZIA));

      fireEvent.press(retry);

      await waitFor(() =>
        expect(screen.queryByRole('button', { name: 'Tentar novamente' })).toBeNull(),
      );
      expect(fetchMock).toHaveBeenCalled();
      expectOnlySelected(tab);
    },
  );

  it.each(['/inicio', '/ordens-servico', '/clientes', '/catalogo'])(
    'should go to /login without bar when the API rejects the stored token on resume at %s (US-INI-NAV-05)',
    async (path) => {
      await storeTokenSession(VALID_TOKEN);
      fetchMock.mockResolvedValue(fakeResponse(401, {}));

      renderApp(path);

      expect(screen.queryByTestId('menu-tab-bar')).toBeNull();
      await waitFor(() =>
        expect(screen.getByText('Sua sessão expirou. Faça login novamente.')).toBeTruthy(),
      );
      expect(app.getPathname()).toBe('/login');
      expect(screen.queryByTestId('menu-tab-bar')).toBeNull();
      // Só a conferência da sessão saiu: a tela pedida não chegou a buscar nada.
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(await SecureStore.getItemAsync('mecanicaSaoJorge.auth.token')).toBeNull();
    },
  );

  it.each(['/inicio', '/ordens-servico', '/clientes', '/catalogo'])(
    'should show only the loading state on %s while the session is being checked',
    async (path) => {
      await storeTokenSession(VALID_TOKEN);
      fetchMock.mockReturnValue(new Promise(() => undefined));

      renderApp(path);

      await waitFor(() => expect(fetchMock).toHaveBeenCalled());
      expect(screen.queryByTestId('menu-tab-bar')).toBeNull();
      expect(screen.queryByRole('header')).toBeNull();
      expect(screen.getByLabelText(t('sessao.inicializando.rotulo'))).toBeTruthy();
      screen.unmount();
    },
  );

  it.each([
    ['there is no network', () => Promise.reject(new TypeError('Network request failed'))],
    ['the API answers 500', () => Promise.resolve(fakeResponse(500, {}))],
  ])('should keep the session and open Início when %s on resume', async (_case, answer) => {
    await storeTokenSession(VALID_TOKEN);
    fetchMock.mockImplementation(answer);

    renderApp('/');

    await waitFor(() => expect(app.getPathname()).toBe('/inicio'));
    expectOnlySelected('Início');
    expect(await SecureStore.getItemAsync('mecanicaSaoJorge.auth.token')).toBe(VALID_TOKEN);
  });
});
