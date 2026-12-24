import { fireEvent, screen } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import OrdensScreen from './order-list-screen';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mockPush = jest.fn();
let mockParametros: Record<string, string> = {};
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useLocalSearchParams: () => mockParametros,
  useFocusEffect: jest.fn(),
}));

const tratarSessaoExpirada = jest.fn(async () => undefined);

const ORDEM = {
  id: 210,
  status: 'ABERTA',
  previsaoEntrega: '2026-11-11',
  valorTotal: 0,
  cliente: { id: 1, nome: 'Cliente Ficticio' },
  veiculo: { id: 2, placa: 'ABC1D23', modelo: 'Gol' },
};

function pagina(itens: unknown[]): Response {
  return fakeResponse(200, {
    itens,
    pagina: 0,
    tamanho: 20,
    totalItens: itens.length,
    totalPaginas: itens.length === 0 ? 0 : 1,
  });
}

describe('OrdensScreen', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockParametros = {};
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada,
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
  });

  it('should announce loading when the list is being fetched', () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));

    renderWithSafeArea(<OrdensScreen />);

    expect(screen.getByRole('progressbar', { name: 'Carregando ordens de serviço…' })).toBeTruthy();
  });

  it('should offer to open the first order when there is none', async () => {
    fetchMock.mockResolvedValue(pagina([]));

    renderWithSafeArea(<OrdensScreen />);
    fireEvent.press(await screen.findByRole('button', { name: 'Abrir primeira OS' }));

    expect(mockPush).toHaveBeenCalledWith('/ordens-servico/nova');
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('should open the detail when an order card is pressed', async () => {
    fetchMock.mockResolvedValue(pagina([ORDEM]));

    renderWithSafeArea(<OrdensScreen />);
    fireEvent.press(await screen.findByRole('button', { name: /^OS 0210/ }));

    expect(mockPush).toHaveBeenCalledWith('/ordens-servico/210');
  });

  it('should show a connection error with a retry that loads again', async () => {
    fetchMock.mockResolvedValueOnce(fakeResponse(500, {}));
    fetchMock.mockResolvedValue(pagina([ORDEM]));

    renderWithSafeArea(<OrdensScreen />);
    fireEvent.press(await screen.findByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByText('OS #0210')).toBeTruthy();
  });

  it('should send the status and offer to clear it when the filter is empty', async () => {
    fetchMock.mockResolvedValueOnce(pagina([ORDEM]));
    fetchMock.mockResolvedValueOnce(pagina([]));
    fetchMock.mockResolvedValue(pagina([ORDEM]));

    renderWithSafeArea(<OrdensScreen />);
    fireEvent.press(await screen.findByRole('radio', { name: 'Cancelada' }));

    expect(await screen.findByText('Nenhuma OS cancelada')).toBeTruthy();
    expect(fetchMock.mock.calls[1]?.[0]).toContain('status=CANCELADA');
    fireEvent.press(screen.getByRole('button', { name: 'Limpar filtro' }));
    expect(await screen.findByText('OS #0210')).toBeTruthy();
  });

  it('should search by the typed term and offer to clear it when nothing matches', async () => {
    fetchMock.mockResolvedValueOnce(pagina([ORDEM]));
    fetchMock.mockResolvedValue(pagina([]));

    renderWithSafeArea(<OrdensScreen />);
    await screen.findByText('OS #0210');
    fireEvent.changeText(screen.getByLabelText('Buscar ordens por cliente ou placa'), 'ZZZ');

    expect(await screen.findByText('Nenhuma OS para “ZZZ”')).toBeTruthy();
    // O X do campo e a ação do estado vazio têm o mesmo nome e fazem a mesma coisa.
    expect(screen.getAllByRole('button', { name: 'Limpar busca' })).toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]?.[0]).toContain('q=ZZZ');
  });

  it('should confirm the new order number when it arrives by the route', async () => {
    mockParametros = { aviso: 'osAberta', avisoId: '1', os: '211' };
    fetchMock.mockResolvedValue(pagina([ORDEM]));

    renderWithSafeArea(<OrdensScreen />);

    expect(await screen.findByText('OS #0211 aberta com sucesso.')).toBeTruthy();
  });

  it('should ignore a notice whose order id is not numeric', async () => {
    mockParametros = { aviso: 'osAberta', avisoId: '1', os: '<b>x</b>' };
    fetchMock.mockResolvedValue(pagina([ORDEM]));

    renderWithSafeArea(<OrdensScreen />);
    await screen.findByText('OS #0210');

    expect(screen.queryByTestId('inline-notice')).toBeNull();
  });

  it('should end the session and show no data when the API answers 401', async () => {
    fetchMock.mockResolvedValue(fakeResponse(401, {}));

    renderWithSafeArea(<OrdensScreen />);
    await screen.findByRole('progressbar');

    expect(tratarSessaoExpirada).toHaveBeenCalled();
    expect(screen.queryByText('Cliente Ficticio')).toBeNull();
  });
});
