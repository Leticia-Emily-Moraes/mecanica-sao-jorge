import { act, fireEvent, within } from '@testing-library/react-native';
import { renderRouter, screen, waitFor } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';
import { FlatList } from 'react-native';

import type { Parcela } from '@/services/parcelas-types';
import { parcelaDaApi, respostaDeParcelas } from '@/test-utils/fake-parcelas';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import RootLayout from '../../app/_layout';
import IndexScreen from '../../app/index';
import LoginScreen from '../../app/login';
import MenuLayout from '../../app/(menu)/_layout';
import InicioScreen from '../../app/(menu)/inicio';
import ClientesLayout from '../../app/(menu)/clientes/_layout';
import ClientesRoute from '../../app/(menu)/clientes/index';

/**
 * F54 com o Expo Router e o `AuthProvider` reais (só a rede é falsa): a volta à
 * aba pela barra e a saída para o Login quando a API responde 401.
 */
const CONTEXTO_APP = {
  _layout: RootLayout,
  index: IndexScreen,
  login: LoginScreen,
  '(menu)/_layout': MenuLayout,
  '(menu)/inicio': InicioScreen,
  '(menu)/clientes/_layout': ClientesLayout,
  '(menu)/clientes/index': ClientesRoute,
};

const secureStoreMock = SecureStore as unknown as { __limparArmazenamentoDeTeste: () => void };
const PAGINA_VAZIA = { itens: [], pagina: 0, tamanho: 20, totalItens: 0, totalPaginas: 0 };

describe('Início: Pagamentos pendentes com roteador e sessão reais', () => {
  let parcelas: readonly Parcela[];
  let recusar: (url: string) => boolean;
  let fetchMock: jest.Mock;
  let app: ReturnType<typeof renderRouter>;

  async function abrirInicio(): Promise<void> {
    await SecureStore.setItemAsync('mecanicaSaoJorge.auth.token', 'token-ficticio');
    await SecureStore.setItemAsync(
      'mecanicaSaoJorge.auth.usuario',
      JSON.stringify({ id: 1, nome: 'Pessoa Ficticia', email: 'qa@exemplo.test', perfil: 'ADMIN' }),
    );
    app = renderRouter(CONTEXTO_APP, { initialUrl: '/inicio' });
  }

  function aba(nome: string): void {
    fireEvent.press(within(screen.getByTestId('menu-tab-bar')).getByRole('tab', { name: nome }));
  }

  async function sairEVoltar(): Promise<void> {
    aba('Clientes');
    await waitFor(() => expect(app.getPathname()).toBe('/clientes'));
    aba('Início');
  }

  function chamadasDeParcelas(): readonly string[] {
    return fetchMock.mock.calls
      .map(([url]) => String(url).replace(/^.*\/api\/v1/, ''))
      .filter((url) => url.startsWith('/parcelas'));
  }

  async function esperarLogin(): Promise<void> {
    await waitFor(() => expect(app.getPathname()).toBe('/login'));
    expect(screen.queryByText(/Marina|R\$/, { includeHiddenElements: true })).toBeNull();
    expect(screen.queryByLabelText(/Marina|R\$/, { includeHiddenElements: true })).toBeNull();
    expect(await SecureStore.getItemAsync('mecanicaSaoJorge.auth.token')).toBeNull();
  }

  beforeEach(() => {
    secureStoreMock.__limparArmazenamentoDeTeste();
    parcelas = [parcelaDaApi(1, { saldo: 1250 }), parcelaDaApi(2, { saldo: 80 })];
    recusar = () => false;
    fetchMock = mockFetch();
    fetchMock.mockImplementation((url: string) => {
      if (recusar(url)) {
        return Promise.resolve(fakeResponse(401, {}));
      }
      if (url.includes('/parcelas')) {
        return Promise.resolve(respostaDeParcelas(url, parcelas));
      }
      return Promise.resolve(fakeResponse(200, url.endsWith('/vagas') ? [] : PAGINA_VAZIA));
    });
  });

  it('should reload from the first page and drop the paid installment when the tab is focused again', async () => {
    await abrirInicio();
    await screen.findByText('R$ 1.330,00');
    parcelas = [parcelaDaApi(2, { saldo: 30, status: 'PARCIAL' })];
    fetchMock.mockClear();

    await sairEVoltar();

    await waitFor(() => expect(screen.getByText('1 parcela')).toBeTruthy());
    expect(screen.queryByText('Marina Exemplo 1')).toBeNull();
    expect(screen.getByText('Parcial')).toBeTruthy();
    expect([...chamadasDeParcelas()].sort()).toEqual([
      '/parcelas/resumo',
      '/parcelas?page=0&size=20',
    ]);
  });

  it.each([
    ['summary', (url: string) => url.endsWith('/parcelas/resumo')],
    ['list', (url: string) => url.includes('/parcelas?')],
  ])(
    'should go to Login without name or value when only the %s answers 401 on focus',
    async (_qual, alvo) => {
      await abrirInicio();
      await screen.findByText('R$ 1.330,00');
      recusar = alvo;

      await sairEVoltar();

      await esperarLogin();
    },
  );

  it('should go to Login without name or value when the next page answers 401', async () => {
    parcelas = Array.from({ length: 25 }, (_, i) => parcelaDaApi(i + 1));
    await abrirInicio();
    await screen.findByText('25 parcelas');
    recusar = (url) => url.includes('page=1');

    act(() => {
      screen.UNSAFE_getByType(FlatList).props.onEndReached({ distanceFromEnd: 0 });
    });

    await esperarLogin();
  });
});
