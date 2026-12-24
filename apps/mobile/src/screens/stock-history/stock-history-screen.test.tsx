import { fireEvent, screen } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { selecionarPeca } from '@/navigation/selected-catalog-item';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import StockHistoryScreen from './stock-history-screen';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn(), dismissTo: jest.fn() }),
  useLocalSearchParams: () => mockParams,
  useFocusEffect: jest.fn(),
}));

const PECA = {
  id: 7,
  nome: 'Filtro de óleo',
  codigo: 'FO-1023',
  precoVenda: 32,
  quantidadeEstoque: 4,
  estoqueMinimo: 5,
  estoqueBaixo: true,
};

function movimentacao(id: number, tipo: string, quantidade: number, motivo: string): unknown {
  return {
    id,
    tipo,
    quantidade,
    quantidadeAnterior: 0,
    quantidadePosterior: 4,
    motivo,
    usuario: 'Pessoa QA',
    criadoEm: '2026-11-23T12:00:00',
  };
}

function pagina(itens: unknown[]): Response {
  return fakeResponse(200, {
    itens,
    pagina: 0,
    tamanho: 20,
    totalItens: itens.length,
    totalPaginas: itens.length === 0 ? 0 : 1,
  });
}

describe('StockHistoryScreen', () => {
  let fetchMock: jest.Mock;

  function responder(historico: () => Promise<Response>): void {
    fetchMock.mockImplementation((url: string) =>
      String(url).includes('/movimentacoes') ? historico() : Promise.resolve(pagina([PECA])),
    );
  }

  beforeEach(() => {
    jest.clearAllMocks();
    mockParams = { pecaId: '7' };
    selecionarPeca(PECA);
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
  });

  it('should show type, signed quantity and reason in the order of the API', async () => {
    responder(() =>
      Promise.resolve(
        pagina([
          movimentacao(2, 'SAIDA', -4, 'Uso em OS-0002'),
          movimentacao(1, 'ENTRADA', 20, 'Compra'),
        ]),
      ),
    );

    renderWithSafeArea(<StockHistoryScreen />);

    const linhas = await screen.findAllByLabelText(/^Item do histórico/);
    expect(linhas[0].props.accessibilityLabel).toMatch(
      /^Item do histórico: Saída, −4 un\., Uso em OS-0002, 23\/11\/2026/,
    );
    expect(screen.getByText('+20 un.')).toBeTruthy();
    expect(screen.queryByText(/Pessoa QA/)).toBeNull();
  });

  it('should show the balance and low stock alert reread from the API', async () => {
    responder(() => Promise.resolve(pagina([])));

    renderWithSafeArea(<StockHistoryScreen />);

    expect(await screen.findByText('Estoque atual: 4 un. · mínimo 5 un.')).toBeTruthy();
    expect(screen.getByText('Estoque baixo')).toBeTruthy();
  });

  it('should show the empty message when there is no movement', async () => {
    responder(() => Promise.resolve(pagina([])));

    renderWithSafeArea(<StockHistoryScreen />);

    expect(await screen.findByText('Nenhuma movimentação ainda')).toBeTruthy();
  });

  it('should announce loading while the history is fetched', () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));

    renderWithSafeArea(<StockHistoryScreen />);

    expect(screen.getByRole('progressbar', { name: 'Carregando histórico…' })).toBeTruthy();
  });

  it('should retry after a failure', async () => {
    let falhar = true;
    responder(() =>
      Promise.resolve(
        falhar ? fakeResponse(500, {}) : pagina([movimentacao(1, 'AJUSTE', 0, 'Contagem')]),
      ),
    );
    renderWithSafeArea(<StockHistoryScreen />);
    const botao = await screen.findByRole('button', { name: 'Tentar novamente' });
    falhar = false;

    fireEvent.press(botao);

    expect(await screen.findByText('Contagem')).toBeTruthy();
  });

  it('should show not found when the part no longer exists', async () => {
    responder(() => Promise.resolve(fakeResponse(404, {})));

    renderWithSafeArea(<StockHistoryScreen />);

    expect(await screen.findByText('Registro não encontrado')).toBeTruthy();
  });

  it('should show the recorded notice that arrives by the route', async () => {
    mockParams = { pecaId: '7', aviso: 'movimentacaoRegistrada', avisoId: '9' };
    responder(() => Promise.resolve(pagina([movimentacao(1, 'ENTRADA', 2, 'Compra')])));

    renderWithSafeArea(<StockHistoryScreen />);

    expect(await screen.findByText('Movimentação registrada.')).toBeTruthy();
  });
});
