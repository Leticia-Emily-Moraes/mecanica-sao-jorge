import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { fakeParcel } from '@/test-utils/fake-parcel';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { PaymentForm } from './payment-form';

const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('@/hooks/use-auth', () => ({ useAuth: () => mockAuth }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn() }),
  useNavigation: () => ({ addListener: () => () => {}, dispatch: jest.fn() }),
}));

const onSair = jest.fn();
const onRegistrado = jest.fn();
let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
  onSair.mockClear();
  onRegistrado.mockClear();
});

function renderizar(parcela = fakeParcel()): void {
  renderWithSafeArea(<PaymentForm parcela={parcela} onSair={onSair} onRegistrado={onRegistrado} />);
}

describe('PaymentForm', () => {
  it('should show the balance sent by the API when the parcel is open', () => {
    renderizar();

    expect(screen.getByText(/^Saldo R\$\s100,00$/)).toBeTruthy();
    expect(screen.getByLabelText(/^Valor do pagamento/)).toBeTruthy();
  });

  it('should hide the form when the parcel is already paid', () => {
    renderizar(fakeParcel({ status: 'PAGO', saldo: 0 }));

    expect(screen.queryByLabelText(/^Valor do pagamento/)).toBeNull();
    expect(screen.getByText(/não tem saldo em aberto/)).toBeTruthy();
  });

  it('should notify the owner when the payment is registered', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, { id: 1, lancamentoId: 2 }));
    renderizar();

    fireEvent.changeText(screen.getByLabelText(/^Valor do pagamento/), '10,00');
    fireEvent.press(screen.getByRole('radio', { name: 'Pix' }));
    fireEvent.press(screen.getByRole('button', { name: 'Registrar pagamento' }));

    await waitFor(() => expect(onRegistrado).toHaveBeenCalledTimes(1));
  });

  it('should show the parcel context when it is already paid', () => {
    renderizar(fakeParcel({ status: 'PAGO', saldo: 0 }));

    expect(screen.getByText(/^Parcela 2 de 3 · R\$\s150,00 · Paga$/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Voltar para parcelas' })).toBeTruthy();
  });

  it('should show the currency prefix once there is a value', () => {
    renderizar();
    expect(screen.queryByText('R$')).toBeNull();

    fireEvent.changeText(screen.getByLabelText(/^Valor do pagamento/), '10');

    expect(screen.getByText('R$')).toBeTruthy();
  });

  it('should explain the conflict when the API answers 409', async () => {
    fetchMock.mockResolvedValue(fakeResponse(409, { mensagem: 'Conflito' }));
    renderizar();

    fireEvent.changeText(screen.getByLabelText(/^Valor do pagamento/), '10,00');
    fireEvent.press(screen.getByRole('radio', { name: 'Pix' }));
    fireEvent.press(screen.getByRole('button', { name: 'Registrar pagamento' }));

    expect(await screen.findByText(/outra gravação nesta parcela/)).toBeTruthy();
  });

  it('should stop the form when an earlier attempt already registered the payment', async () => {
    fetchMock.mockResolvedValue(fakeResponse(500, {}));
    renderizar();
    fireEvent.changeText(screen.getByLabelText(/^Valor do pagamento/), '10,00');
    fireEvent.press(screen.getByRole('radio', { name: 'Pix' }));
    fireEvent.press(screen.getByRole('button', { name: 'Registrar pagamento' }));
    await screen.findByText(/Não foi possível registrar/);
    fetchMock.mockResolvedValue(
      fakeResponse(422, { codigo: 'CHAVE_IDEMPOTENCIA_REUTILIZADA', mensagem: 'x', erros: [] }),
    );

    fireEvent.changeText(screen.getByLabelText(/^Valor do pagamento/), '20,00');
    fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByText(/Nada foi gravado de novo/)).toBeTruthy();
    expect(screen.queryByLabelText(/^Valor do pagamento/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Voltar para parcelas' })).toBeTruthy();
  });

  it('should leave without sending when cancelled', () => {
    renderizar();

    fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onSair).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
