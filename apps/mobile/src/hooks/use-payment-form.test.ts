import { act, renderHook } from '@testing-library/react-native';

import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { usePaymentForm } from './use-payment-form';

const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('./use-auth', () => ({ useAuth: () => mockAuth }));

let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = mockFetch();
});

function preencherEEnviar(resposta: Response): { current: ReturnType<typeof usePaymentForm> } {
  fetchMock.mockResolvedValue(resposta);
  const { result } = renderHook(() => usePaymentForm(7));
  act(() => {
    result.current.alterar('valor', '10');
    result.current.alterar('formaPagamento', 'DINHEIRO');
  });
  return result;
}

describe('usePaymentForm', () => {
  it('should map a 400 field without key to the app message', async () => {
    const result = preencherEEnviar(fakeResponse(400, { erros: [{ campo: 'data', chave: null }] }));

    await act(async () => {
      await result.current.enviar();
    });

    expect(result.current.errosDeCampo.data).toBe('fin.pagamento.erroDataFutura');
  });

  it('should keep the API rule and clear it when the value changes', async () => {
    const result = preencherEEnviar(
      fakeResponse(422, { codigo: 'PAGAMENTO_EXCEDE_SALDO', mensagem: 'Excede', erros: [] }),
    );
    await act(async () => {
      await result.current.enviar();
    });
    expect(result.current.regra).toEqual({ codigo: 'PAGAMENTO_EXCEDE_SALDO', mensagem: 'Excede' });

    act(() => result.current.alterar('valor', '5'));

    expect(result.current.regra).toBeNull();
  });
});
