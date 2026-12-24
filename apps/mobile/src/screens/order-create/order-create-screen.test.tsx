import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import NovaOrdemScreen from './order-create-screen';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mockDismissTo = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    dismissTo: mockDismissTo,
    canGoBack: () => true,
  }),
  useFocusEffect: jest.fn(),
}));

const tratarSessaoExpirada = jest.fn(async () => undefined);

const CLIENTES = {
  itens: [{ id: 1, nome: 'Cliente Ficticio', telefone: '11900000001', email: 'x@exemplo.test' }],
  pagina: 0,
  tamanho: 20,
  totalItens: 1,
  totalPaginas: 1,
};
const VEICULOS = [{ id: 2, placa: 'ABC1D23', modelo: 'Gol', marca: 'VW', ano: 2020 }];

describe('NovaOrdemScreen', () => {
  let fetchMock: jest.Mock;
  let respostaDoPost: Response;

  function chamadasDePost(): unknown[][] {
    return fetchMock.mock.calls.filter(
      ([, init]) => (init as RequestInit | undefined)?.method === 'POST',
    );
  }

  async function preencher(): Promise<void> {
    fireEvent.press(await screen.findByRole('button', { name: 'Cliente *, Selecione o cliente' }));
    fireEvent.press(await screen.findByRole('radio', { name: 'Cliente Ficticio' }));
    fireEvent.press(await screen.findByRole('button', { name: 'Veículo *, Selecione o veículo' }));
    fireEvent.press(await screen.findByRole('radio', { name: 'ABC1D23 · Gol' }));
    fireEvent.changeText(screen.getByLabelText('Descrição do problema *'), 'Barulho no freio');
    fireEvent.changeText(screen.getByLabelText('Previsão de entrega *'), '31122099');
  }

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada,
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
    respostaDoPost = fakeResponse(201, { id: 211, status: 'ABERTA' });
    fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
      if (init?.method === 'POST') {
        return respostaDoPost;
      }
      return fakeResponse(200, url.includes('/veiculos') ? VEICULOS : CLIENTES);
    });
  });

  it('should show the client selector without contact data when opened', async () => {
    renderWithSafeArea(<NovaOrdemScreen />);
    fireEvent.press(await screen.findByRole('button', { name: 'Cliente *, Selecione o cliente' }));

    expect(await screen.findByRole('radio', { name: 'Cliente Ficticio' })).toBeTruthy();
    expect(screen.queryByText(/11900000001|exemplo\.test/)).toBeNull();
  });

  it('should send one request and go back to the list when submitted twice', async () => {
    renderWithSafeArea(<NovaOrdemScreen />);
    await preencher();

    const abrir = screen.getByRole('button', { name: 'Abrir OS' });
    fireEvent.press(abrir);
    fireEvent.press(abrir);

    await waitFor(() => expect(mockDismissTo).toHaveBeenCalled());
    expect(chamadasDePost()).toHaveLength(1);
    expect(JSON.parse((chamadasDePost()[0]?.[1] as RequestInit).body as string)).toEqual({
      clienteId: 1,
      veiculoId: 2,
      descricaoProblema: 'Barulho no freio',
      previsaoEntrega: '2099-12-31',
    });
    expect(mockDismissTo).toHaveBeenCalledWith({
      pathname: '/ordens-servico',
      params: expect.objectContaining({ aviso: 'osAberta', os: '211' }),
    });
  });

  it('should keep what was typed and show the API message when refused with 422', async () => {
    respostaDoPost = fakeResponse(422, {
      erro: 'VEICULO_DE_OUTRO_CLIENTE',
      mensagem: 'O veículo não pertence ao cliente.',
    });
    renderWithSafeArea(<NovaOrdemScreen />);
    await preencher();

    fireEvent.press(screen.getByRole('button', { name: 'Abrir OS' }));

    expect(await screen.findByText('O veículo não pertence ao cliente.')).toBeTruthy();
    expect(screen.getByDisplayValue('Barulho no freio')).toBeTruthy();
    expect(screen.getByDisplayValue('31/12/2099')).toBeTruthy();
    expect(mockDismissTo).not.toHaveBeenCalled();
  });

  it('should offer retry and way back when the first load fails', async () => {
    fetchMock.mockResolvedValue(fakeResponse(500, {}));

    renderWithSafeArea(<NovaOrdemScreen />);

    expect(await screen.findByText('Não foi possível carregar clientes e veículos')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Voltar para a lista' })).toBeTruthy();
  });
});
