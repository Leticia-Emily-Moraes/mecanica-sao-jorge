import { act, fireEvent, screen } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import OrdemDetalheScreen from './order-detail-screen';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn(), push: jest.fn(), canGoBack: () => true }),
  useLocalSearchParams: () => ({ ordemId: '207' }),
  useFocusEffect: jest.fn(),
}));

const ORDEM = {
  id: 207,
  status: 'EM_ANDAMENTO',
  dataAbertura: '2026-12-20T13:00:00Z',
  previsaoEntrega: null,
  descricaoProblema: 'Problema sigiloso',
  cliente: { id: 1, nome: 'Cliente Sigiloso' },
  veiculo: { id: 2, placa: 'ABC1D23', marca: 'VW', modelo: 'Gol' },
  itensServico: [
    { id: 11, servicoId: 3, nome: 'Alinhamento', valorCobrado: 120, quantidade: 1, subtotal: 120 },
  ],
  itensPecas: [],
  subtotalServicos: 120,
  subtotalPecas: 0,
  desconto: 0,
  valorTotal: 120,
};

describe('OrdemDetalheScreen writes', () => {
  let fetchMock: jest.Mock;
  let remocao: () => Promise<Response>;
  const tratarSessaoExpirada = jest.fn(async () => undefined);

  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-sigiloso',
      tratarSessaoExpirada,
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
    fetchMock.mockImplementation((url: string, init: RequestInit) => {
      if (init.method === 'DELETE') {
        return remocao();
      }
      return Promise.resolve(
        fakeResponse(200, url.endsWith('/transicoes') ? ['FINALIZADA'] : ORDEM),
      );
    });
  });

  async function remover(): Promise<void> {
    renderWithSafeArea(<OrdemDetalheScreen />);
    fireEvent.press(await screen.findByRole('button', { name: 'Remover Alinhamento' }));
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Remover item' }));
    });
    expect(fetchMock.mock.calls.some(([, init]) => init.method === 'DELETE')).toBe(true);
  }

  it('should drop the session when removing an item receives 401', async () => {
    remocao = () => Promise.resolve(fakeResponse(401, {}));

    await remover();

    expect(tratarSessaoExpirada).toHaveBeenCalled();
  });

  it('should write no personal data or token to the log when a write fails', async () => {
    const logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map((nivel) =>
      jest.spyOn(console, nivel).mockImplementation(() => undefined),
    );
    remocao = () => Promise.reject(new TypeError('Network request failed'));

    await remover();

    const escrito = JSON.stringify(logs.flatMap((espia) => espia.mock.calls));
    expect(escrito).not.toMatch(/Sigiloso|sigiloso|ABC1D23/);
    logs.forEach((espia) => espia.mockRestore());
  });
});
