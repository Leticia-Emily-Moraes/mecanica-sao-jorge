import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import NovoLancamentoScreen from './entry-create-screen';

const mockRouter = {
  back: jest.fn(),
  replace: jest.fn(),
  dismissTo: jest.fn(),
  canGoBack: jest.fn(() => true),
};
const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('@/hooks/use-auth', () => ({ useAuth: () => mockAuth }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useNavigation: () => ({ addListener: () => () => {}, dispatch: jest.fn() }),
}));

let fetchMock: jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  fetchMock = mockFetch();
});

describe('NovoLancamentoScreen', () => {
  it('should go back to Financeiro with the success notice after saving', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, { id: 9 }));
    renderWithSafeArea(<NovoLancamentoScreen />);

    fireEvent.press(screen.getByRole('radio', { name: 'Entrada' }));
    fireEvent.changeText(screen.getByLabelText(/^Valor/), '40');
    fireEvent.changeText(screen.getByLabelText(/^Descrição/), 'Venda fictícia');
    fireEvent.changeText(screen.getByLabelText(/^Data/), '05112026');
    fireEvent.press(screen.getByRole('button', { name: 'Salvar lançamento' }));

    await waitFor(() =>
      expect(mockRouter.dismissTo).toHaveBeenCalledWith({
        pathname: '/financeiro',
        params: { aviso: 'lancamentoRegistrado', avisoId: expect.any(String) },
      }),
    );
  });

  it('should open Financeiro when there is no screen to go back to', () => {
    mockRouter.canGoBack.mockReturnValueOnce(false);
    renderWithSafeArea(<NovoLancamentoScreen />);

    fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));

    expect(mockRouter.replace).toHaveBeenCalledWith('/financeiro');
  });
});
