import { act, fireEvent, screen } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { selecionarPeca } from '@/navigation/selected-catalog-item';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import StockMovementScreen from './stock-movement-screen';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mockReplace = jest.fn();
const mockPush = jest.fn();
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush, back: jest.fn() }),
  useNavigation: () => ({ addListener: () => () => undefined, dispatch: jest.fn() }),
  useLocalSearchParams: () => mockParams,
}));

const PECA = {
  id: 7,
  nome: 'Filtro de óleo',
  codigo: 'FO-1023',
  precoVenda: 32,
  quantidadeEstoque: 12,
  estoqueMinimo: 5,
  estoqueBaixo: false,
};

function preencher(tipo: string, quantidade: string, motivo: string): void {
  fireEvent.press(screen.getByRole('radio', { name: tipo }));
  fireEvent.changeText(screen.getByLabelText(/^(Quantidade|Contagem final)/), quantidade);
  fireEvent.changeText(screen.getByLabelText(/^Motivo \*/), motivo);
}

async function registrar(): Promise<void> {
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: 'Registrar movimentação' }));
  });
}

describe('StockMovementScreen', () => {
  let fetchMock: jest.Mock;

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

  it('should open with no type chosen and require type, quantity and reason', async () => {
    renderWithSafeArea(<StockMovementScreen />);

    await registrar();

    expect(screen.getByRole('radio', { name: 'Entrada' }).props.accessibilityState.checked).toBe(
      false,
    );
    expect(screen.getByText('Selecione o tipo de movimentação')).toBeTruthy();
    expect(screen.getByText('Informe um valor maior que zero')).toBeTruthy();
    expect(screen.getByText('Informe o motivo da movimentação.')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should show the resulting balance only while the output fits the stock', () => {
    renderWithSafeArea(<StockMovementScreen />);

    preencher('Saída', '4', 'Uso em OS-0002');
    expect(screen.getByText('Saldo após a saída: 8 un.')).toBeTruthy();

    preencher('Saída', '15', 'Uso em OS-0002');
    expect(screen.queryByText(/Saldo após a saída/)).toBeNull();
  });

  it('should relabel the quantity as the final count when adjusting', async () => {
    renderWithSafeArea(<StockMovementScreen />);
    preencher('Ajuste', '-1', 'Contagem');

    await registrar();

    expect(screen.getByText('Contagem final (un.) *')).toBeTruthy();
    expect(screen.getByText('Informe um número inteiro maior ou igual a zero.')).toBeTruthy();
  });

  it('should show the available quantity when the output is above the stock', async () => {
    fetchMock.mockResolvedValueOnce(
      fakeResponse(400, {
        mensagem: 'recusado',
        erros: [{ campo: 'quantidade', chave: 'movimentacao.form.quantidade.insuficiente' }],
      }),
    );
    fetchMock.mockResolvedValueOnce(
      fakeResponse(200, {
        itens: [{ ...PECA, quantidadeEstoque: 3, estoqueBaixo: true }],
        pagina: 0,
        tamanho: 20,
        totalItens: 1,
        totalPaginas: 1,
      }),
    );
    renderWithSafeArea(<StockMovementScreen />);
    preencher('Saída', '5', 'Venda');

    await registrar();

    expect(screen.getByText('O estoque atual é 3 un. Informe até 3.')).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('should open the history with the notice when recorded', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(201, {
        id: 1,
        tipo: 'ENTRADA',
        quantidade: 2,
        quantidadeAnterior: 12,
        quantidadePosterior: 14,
        motivo: 'Compra',
        usuario: 'Pessoa QA',
        criadoEm: '2026-12-23T12:00:00',
      }),
    );
    renderWithSafeArea(<StockMovementScreen />);
    preencher('Entrada', '2', 'Compra');

    await registrar();

    expect(mockReplace).toHaveBeenCalledWith({
      pathname: '/catalogo/pecas/7/historico',
      params: expect.objectContaining({ aviso: 'movimentacaoRegistrada' }),
    });
  });

  it.each([
    [
      'offline',
      () => Promise.reject(new TypeError('offline')),
      /Não conseguimos registrar/,
      'Registrar movimentação',
    ],
    [
      'a concurrent write',
      () => Promise.resolve(fakeResponse(409, { mensagem: 'recusado', erros: [] })),
      /Outra gravação está em andamento/,
      'Tentar novamente',
    ],
  ])('should keep the data and explain when there is %s', async (_caso, resposta, texto, botao) => {
    fetchMock.mockImplementation(resposta);
    renderWithSafeArea(<StockMovementScreen />);
    preencher('Entrada', '2', 'Compra');

    await registrar();

    expect(screen.getByText(texto)).toBeTruthy();
    expect(screen.getByRole('button', { name: botao })).toBeTruthy();
    expect(screen.getByLabelText(/^Motivo \*/).props.value).toBe('Compra');
  });

  it('should open the history from the link', () => {
    renderWithSafeArea(<StockMovementScreen />);

    fireEvent.press(screen.getByRole('link', { name: 'Ver histórico desta peça' }));

    expect(mockPush).toHaveBeenCalledWith('/catalogo/pecas/7/historico');
  });

  it('should show not found when the part was not opened from the list', () => {
    mockParams = { pecaId: '99' };

    renderWithSafeArea(<StockMovementScreen />);

    expect(screen.getByText('Registro não encontrado')).toBeTruthy();
  });
});
