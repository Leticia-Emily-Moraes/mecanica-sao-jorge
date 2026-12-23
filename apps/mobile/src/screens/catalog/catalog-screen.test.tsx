import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { guardarSecaoDoCatalogo, lerSecaoDoCatalogo } from '@/navigation/catalog-section';
import { lerPecaSelecionada, lerServicoSelecionado } from '@/navigation/selected-catalog-item';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import CatalogoScreen from './catalog-screen';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mockPush = jest.fn();
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useLocalSearchParams: () => mockParams,
  useFocusEffect: jest.fn(),
}));

const SERVICO = {
  id: 1,
  nome: 'Alinhamento QA',
  valorPadraoMaoObra: 1234.5,
  tempoEstimadoHoras: 1.5,
  ativo: true,
};
const INATIVO = {
  id: 2,
  nome: 'Balanceamento QA',
  valorPadraoMaoObra: 80,
  tempoEstimadoHoras: 1,
  ativo: false,
};

function pagina(itens: unknown[], totalPaginas = 1, numero = 0): unknown {
  return { itens, pagina: numero, tamanho: 20, totalItens: itens.length, totalPaginas };
}

describe('CatalogoScreen · serviços', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockParams = {};
    guardarSecaoDoCatalogo('servicos');
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
  });

  afterEach(() => jest.useRealTimers());

  it('should announce loading while the list is fetched', () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));

    renderWithSafeArea(<CatalogoScreen />);

    expect(screen.getByRole('progressbar', { name: 'Carregando serviços…' })).toBeTruthy();
  });

  it('should show name, value, time and status in text for each service', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, pagina([SERVICO, INATIVO])));

    renderWithSafeArea(<CatalogoScreen />);

    expect(await screen.findByText('Alinhamento QA')).toBeTruthy();
    expect(screen.getByText(/1\.234,50/)).toBeTruthy();
    expect(screen.getByText('Tempo estimado: 1,5 hora')).toBeTruthy();
    expect(screen.getByText('Ativo')).toBeTruthy();
    expect(screen.getByText('Inativo')).toBeTruthy();
  });

  it('should open the edit route with the pressed service kept in memory', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, pagina([SERVICO])));

    renderWithSafeArea(<CatalogoScreen />);
    fireEvent.press(await screen.findByRole('button', { name: /^Alinhamento QA, Ativo/ }));

    expect(mockPush).toHaveBeenCalledWith('/catalogo/servicos/1/editar');
    expect(lerServicoSelecionado(1)).toEqual(SERVICO);
  });

  it('should offer to register the first service when the list is empty', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, pagina([], 0)));

    renderWithSafeArea(<CatalogoScreen />);
    fireEvent.press(await screen.findByRole('button', { name: 'Cadastrar serviço' }));

    expect(mockPush).toHaveBeenCalledWith('/catalogo/servicos/novo');
  });

  it('should show a connection error with retry that loads again', async () => {
    fetchMock.mockResolvedValueOnce(fakeResponse(500, {}));
    fetchMock.mockResolvedValueOnce(fakeResponse(200, pagina([SERVICO])));

    renderWithSafeArea(<CatalogoScreen />);
    fireEvent.press(await screen.findByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByText('Alinhamento QA')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('should search on the endpoint and offer to clear when nothing matches', async () => {
    jest.useFakeTimers();
    fetchMock.mockResolvedValueOnce(fakeResponse(200, pagina([SERVICO])));
    fetchMock.mockResolvedValueOnce(fakeResponse(200, pagina([], 0)));

    renderWithSafeArea(<CatalogoScreen />);
    await screen.findByText('Alinhamento QA');
    fireEvent.changeText(screen.getByLabelText('Buscar serviço'), 'zzz');
    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    await waitFor(() => expect(screen.getByText('Nenhum serviço encontrado')).toBeTruthy());
    expect(String(fetchMock.mock.calls[1][0])).toContain('q=zzz');
    // O X do campo e o botão do estado sem resultado.
    expect(screen.getAllByRole('button', { name: 'Limpar busca' })).toHaveLength(2);
  });

  it('should keep the loaded items and offer retry when the next page fails', async () => {
    fetchMock.mockResolvedValueOnce(fakeResponse(200, pagina([SERVICO], 2)));
    fetchMock.mockResolvedValueOnce(fakeResponse(500, {}));

    renderWithSafeArea(<CatalogoScreen />);
    await screen.findByText('Alinhamento QA');
    fireEvent(screen.getByTestId('catalog-list'), 'endReached');

    expect(await screen.findByText('Não foi possível carregar mais itens.')).toBeTruthy();
    expect(screen.getByText('Alinhamento QA')).toBeTruthy();
    fireEvent(screen.getByTestId('catalog-list'), 'endReached');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('should show the success notice that arrives by the route', async () => {
    mockParams = { aviso: 'servicoCadastrado', avisoId: '1' };
    fetchMock.mockResolvedValue(fakeResponse(200, pagina([SERVICO])));

    renderWithSafeArea(<CatalogoScreen />);

    expect(await screen.findByText('Serviço cadastrado.')).toBeTruthy();
  });
});

describe('CatalogoScreen · peças', () => {
  const PECA = {
    id: 7,
    nome: 'Pastilha de freio',
    codigo: 'PF-2045',
    precoVenda: 120,
    quantidadeEstoque: 3,
    estoqueMinimo: 5,
    estoqueBaixo: true,
  };
  let fetchMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockParams = {};
    guardarSecaoDoCatalogo('pecas');
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
  });

  it('should load the parts and show the low stock alert in text', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, pagina([PECA])));

    renderWithSafeArea(<CatalogoScreen />);

    expect(await screen.findByText('Estoque baixo')).toBeTruthy();
    expect(screen.getByText('Em estoque: 3 un. · mínimo 5 un.')).toBeTruthy();
    expect(String(fetchMock.mock.calls[0][0])).toContain('/pecas?');
  });

  it('should open the movement route when the card action is pressed', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, pagina([PECA])));

    renderWithSafeArea(<CatalogoScreen />);
    fireEvent.press(
      await screen.findByRole('button', { name: 'Movimentar estoque, Pastilha de freio' }),
    );

    expect(mockPush).toHaveBeenCalledWith('/catalogo/pecas/7/movimentacao');
    expect(lerPecaSelecionada(7)).toEqual(PECA);
  });

  it('should offer to register the first part when the list is empty', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, pagina([], 0)));

    renderWithSafeArea(<CatalogoScreen />);
    fireEvent.press(await screen.findByRole('button', { name: 'Cadastrar peça' }));

    expect(mockPush).toHaveBeenCalledWith('/catalogo/pecas/nova');
  });

  it('should switch the section when the tab is pressed', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, pagina([], 0)));

    renderWithSafeArea(<CatalogoScreen />);
    await act(async () => {
      fireEvent.press(screen.getByRole('tab', { name: 'Serviços' }));
    });

    expect(screen.getByLabelText('Buscar serviço')).toBeTruthy();
    expect(lerSecaoDoCatalogo()).toBe('servicos');
  });
});
