import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { esquecerParcelaSelecionada, selecionarParcela } from '@/navigation/selected-parcel';
import { fakePageOfParcels, fakeParcel } from '@/test-utils/fake-parcel';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import PagamentoScreen from './parcel-payment-screen';

const mockRouter = {
  back: jest.fn(),
  replace: jest.fn(),
  dismissTo: jest.fn(),
  canGoBack: jest.fn(() => true),
};
const mockRedirect = jest.fn();
const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('@/hooks/use-auth', () => ({ useAuth: () => mockAuth }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => ({
  Redirect: ({ href }: { href: string }) => {
    mockRedirect(href);
    return null;
  },
  useRouter: () => mockRouter,
  useLocalSearchParams: () => ({ parcelaId: '7' }),
  useNavigation: () => ({ addListener: () => () => {}, dispatch: jest.fn() }),
}));

const URL_BASE = 'http://localhost:8080/api/v1';
const HOJE = '2026-11-18';
let fetchMock: jest.Mock;

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(`${HOJE}T12:00:00-03:00`), advanceTimers: true });
  fetchMock = mockFetch();
  Object.values(mockRouter).forEach((mock) => mock.mockClear());
  mockRedirect.mockClear();
  mockAuth.tratarSessaoExpirada.mockClear();
  esquecerParcelaSelecionada();
  selecionarParcela(fakeParcel());
});

afterEach(() => jest.useRealTimers());

function preencher(valor: string): void {
  fireEvent.changeText(screen.getByLabelText(/^Valor do pagamento/), valor);
  fireEvent.press(screen.getByRole('radio', { name: 'Pix' }));
}

function enviar(): void {
  fireEvent.press(screen.getByRole('button', { name: 'Registrar pagamento' }));
}

const REGISTRADO = { id: 31, lancamentoId: 90 };

describe('PagamentoScreen', () => {
  it('should go back to the list when there is no parcel in memory', () => {
    esquecerParcelaSelecionada();

    renderWithSafeArea(<PagamentoScreen />);

    expect(mockRedirect).toHaveBeenCalledWith('/financeiro');
  });

  it('should show the parcel and balance from the API with the date prefilled', () => {
    renderWithSafeArea(<PagamentoScreen />);

    expect(screen.getByText('OS #0012 · Cliente Fictício')).toBeTruthy();
    expect(screen.getByText('Parcela 2 de 3 · Atrasada')).toBeTruthy();
    expect(screen.getByText(/^Saldo R\$\s100,00$/)).toBeTruthy();
    expect(screen.getByDisplayValue('18/11/2026')).toBeTruthy();
    expect(screen.queryByDisplayValue('100,00')).toBeNull();
  });

  it.each([
    ['partial', '40,50', 40.5],
    ['full', '100,00', 100],
  ])('should register a %s payment and return with a notice', async (_tipo, digitado, valor) => {
    fetchMock.mockResolvedValue(fakeResponse(201, REGISTRADO));
    renderWithSafeArea(<PagamentoScreen />);

    preencher(digitado);
    enviar();

    await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0][0]).toBe(`${URL_BASE}/parcelas/7/pagamentos`);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body as string)).toEqual({
      valor,
      formaPagamento: 'PIX',
      data: HOJE,
    });
    expect(mockRouter.dismissTo.mock.calls[0][0]).toMatchObject({
      pathname: '/financeiro',
      params: { aviso: 'pagamentoRegistrado' },
    });
  });

  it('should point out each empty field and send nothing', () => {
    renderWithSafeArea(<PagamentoScreen />);
    fireEvent.changeText(screen.getByLabelText(/^Data do pagamento/), '');

    enviar();

    expect(screen.getByText('O valor precisa ser maior que R$ 0,00.')).toBeTruthy();
    expect(screen.getByText('Selecione a forma de pagamento.')).toBeTruthy();
    expect(screen.getByText('Informe uma data válida no formato dd/mm/aaaa.')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should show the API message next to the value and keep the data on 422', async () => {
    const mensagem = 'Valor do pagamento excede o saldo da parcela';
    fetchMock.mockResolvedValue(
      fakeResponse(422, { codigo: 'PAGAMENTO_EXCEDE_SALDO', mensagem, erros: [] }),
    );
    renderWithSafeArea(<PagamentoScreen />);

    preencher('500');
    enviar();

    expect(await screen.findByText(mensagem)).toBeTruthy();
    expect(screen.getByDisplayValue('500')).toBeTruthy();
    expect(screen.getByRole('radio', { checked: true, name: 'Pix' })).toBeTruthy();
    expect(mockRouter.dismissTo).not.toHaveBeenCalled();
  });

  it('should send once when the button is pressed twice', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    renderWithSafeArea(<PagamentoScreen />);
    preencher('10');
    const botao = screen.getByRole('button', { name: 'Registrar pagamento' });

    fireEvent.press(botao);
    fireEvent.press(botao);

    expect(await screen.findByRole('button', { name: /Registrando/ })).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));
    expect(mockRouter.back).not.toHaveBeenCalled();
  });

  it('should keep the data and offer a retry when the connection fails', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('sem rede'));
    renderWithSafeArea(<PagamentoScreen />);
    preencher('10');
    enviar();
    expect(await screen.findByText(/Seus dados foram mantidos/)).toBeTruthy();
    expect(screen.getByDisplayValue('10')).toBeTruthy();
    // Antes de reenviar, a tela relê a parcela em aberto.
    fetchMock
      .mockResolvedValueOnce(fakeResponse(200, fakePageOfParcels([fakeParcel()])))
      .mockResolvedValueOnce(fakeResponse(201, REGISTRADO));

    fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));

    await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('should show that the parcel is not found on 404', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(404, { codigo: 'PARCELA_NAO_ENCONTRADA', mensagem: 'x', erros: [] }),
    );
    renderWithSafeArea(<PagamentoScreen />);
    preencher('10');

    enviar();

    expect(await screen.findByText('Parcela não encontrada')).toBeTruthy();
  });

  it('should end the session on 401', async () => {
    fetchMock.mockResolvedValue(fakeResponse(401));
    renderWithSafeArea(<PagamentoScreen />);
    preencher('10');

    enviar();

    await waitFor(() => expect(mockAuth.tratarSessaoExpirada).toHaveBeenCalled());
    expect(mockRouter.dismissTo).not.toHaveBeenCalled();
  });

  it('should show a paid parcel without the form', () => {
    selecionarParcela(fakeParcel({ status: 'PAGO', saldo: 0 }));

    renderWithSafeArea(<PagamentoScreen />);

    expect(screen.getByText(/não tem saldo em aberto/)).toBeTruthy();
    expect(screen.queryByLabelText(/^Valor do pagamento/)).toBeNull();
  });

  it('should go back when cancelled', () => {
    renderWithSafeArea(<PagamentoScreen />);

    fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));

    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  });
});
