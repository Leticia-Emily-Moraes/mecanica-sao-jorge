import { fireEvent, screen } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import OrdemDetalheScreen from './order-detail-screen';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mockBack = jest.fn();
const mockReplace = jest.fn();
let mockPodeVoltar = true;
let mockParametros: Record<string, string> = {};
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack, replace: mockReplace, canGoBack: () => mockPodeVoltar }),
  useLocalSearchParams: () => mockParametros,
  useFocusEffect: jest.fn(),
}));

const tratarSessaoExpirada = jest.fn(async () => undefined);

const ORDEM = {
  id: 207,
  status: 'EM_ANDAMENTO',
  dataAbertura: '2026-12-20T13:00:00Z',
  previsaoEntrega: '2026-12-28',
  descricaoProblema: 'Ruido ficticio na suspensao',
  cliente: { id: 1, nome: 'Cliente Ficticio' },
  veiculo: { id: 2, placa: 'ABC1D23', marca: 'VW', modelo: 'Gol' },
  itensServico: [
    { id: 11, servicoId: 3, nome: 'Alinhamento', valorCobrado: 120, quantidade: 1, subtotal: 120 },
  ],
  itensPecas: [
    {
      id: 21,
      pecaId: 4,
      nome: 'Amortecedor',
      codigo: 'AM-1',
      valorUnitarioCobrado: 190,
      quantidade: 2,
      subtotal: 380,
    },
  ],
  subtotalServicos: 120,
  subtotalPecas: 380,
  desconto: 50,
  // Diferente da soma de propósito: a tela mostra o que a API manda.
  valorTotal: 451,
};

const SEM_ITENS = {
  ...ORDEM,
  status: 'ABERTA',
  itensServico: [],
  itensPecas: [],
  subtotalServicos: 0,
  subtotalPecas: 0,
  desconto: 0,
  valorTotal: 0,
};

describe('OrdemDetalheScreen', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockParametros = { ordemId: '207' };
    mockPodeVoltar = true;
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada,
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
  });

  it('should announce loading and offer no edit action while fetching', () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));

    renderWithSafeArea(<OrdemDetalheScreen />);

    expect(screen.getByRole('progressbar', { name: 'Carregando a OS…' })).toBeTruthy();
    expect(screen.getByText('OS #0207')).toBeTruthy();
    // Só o voltar do cabeçalho.
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('should show the data, items and totals sent by the API', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, ORDEM));

    renderWithSafeArea(<OrdemDetalheScreen />);

    expect(await screen.findByText('Cliente Ficticio')).toBeTruthy();
    expect(fetchMock.mock.calls[0]?.[0]).toContain('/ordens-servico/207');
    expect(screen.getByText('EM ANDAMENTO')).toBeTruthy();
    expect(screen.getByText('ABC1D23 · Gol')).toBeTruthy();
    expect(screen.getByText('20/12/2026')).toBeTruthy();
    expect(screen.getByText('28/12/2026')).toBeTruthy();
    expect(screen.getByText('Ruido ficticio na suspensao')).toBeTruthy();
    expect(
      screen.getByLabelText(
        /^Amortecedor, 2 vezes R\$\s190,00, total R\$\s380,00, valor congelado/,
      ),
    ).toBeTruthy();
    expect(screen.getByLabelText(/^Desconto: − R\$\s50,00$/)).toBeTruthy();
    expect(screen.getByLabelText(/^Total: R\$\s451,00$/)).toBeTruthy();
  });

  it('should show each empty section and a zero total when there are no items', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, SEM_ITENS));

    renderWithSafeArea(<OrdemDetalheScreen />);

    expect(await screen.findByLabelText('Nenhum serviço adicionado ainda.')).toBeTruthy();
    expect(screen.getByLabelText('Nenhuma peça adicionada ainda.')).toBeTruthy();
    expect(screen.getByLabelText(/^Total: R\$\s0,00$/)).toBeTruthy();
  });

  it('should warn that items no longer change when the order was delivered', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, { ...SEM_ITENS, status: 'ENTREGUE' }));

    renderWithSafeArea(<OrdemDetalheScreen />);

    expect(await screen.findByLabelText('Nenhum serviço adicionado.')).toBeTruthy();
    expect(screen.getByText(/^OS entregue:/)).toBeTruthy();
  });

  it('should say the order was not found and go back to the list when the API answers 404', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(404, { codigo: 'ORDEM_SERVICO_NAO_ENCONTRADA', mensagem: 'nao existe' }),
    );
    mockPodeVoltar = false;

    renderWithSafeArea(<OrdemDetalheScreen />);
    fireEvent.press(await screen.findByRole('button', { name: 'Voltar para a lista' }));

    expect(screen.getByText('OS não encontrada')).toBeTruthy();
    expect(mockReplace).toHaveBeenCalledWith('/ordens-servico');
  });

  it('should offer to try again when the network fails', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
    fetchMock.mockResolvedValue(fakeResponse(200, ORDEM));

    renderWithSafeArea(<OrdemDetalheScreen />);
    fireEvent.press(await screen.findByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByText('Cliente Ficticio')).toBeTruthy();
  });

  it('should drop the session when the API answers 401', async () => {
    fetchMock.mockResolvedValue(fakeResponse(401, { codigo: 'NAO_AUTENTICADO' }));

    renderWithSafeArea(<OrdemDetalheScreen />);

    await screen.findByRole('progressbar');
    expect(tratarSessaoExpirada).toHaveBeenCalled();
  });
});
