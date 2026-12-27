import { act, renderHook } from '@testing-library/react-native';

import { TEMPO_LIMITE_DO_PAGAMENTO_MS } from '@/services/parcelas-service';
import { fakePageOfParcels, fakeParcel } from '@/test-utils/fake-parcel';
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
  const { result } = renderHook(() => usePaymentForm({ id: 7, valorPago: 0 }));
  act(() => {
    result.current.alterar('valor', '10');
    result.current.alterar('formaPagamento', 'DINHEIRO');
  });
  return result;
}

type Formulario = { current: ReturnType<typeof usePaymentForm> };

async function enviar(result: Formulario): Promise<void> {
  await act(async () => {
    await result.current.enviar();
  });
}

function paginaCom(valorPago: number | null): Response {
  const itens = valorPago === null ? [] : [fakeParcel({ valorPago })];
  return fakeResponse(200, fakePageOfParcels(itens));
}

const PAGAMENTO_GRAVADO = { id: 1, lancamentoId: 2 };

const metodos = (): string[] =>
  fetchMock.mock.calls.map(([, opcoes]) => (opcoes as RequestInit).method ?? 'GET');

describe('usePaymentForm', () => {
  it('should not resend when the reread parcel shows another paid value', async () => {
    const result = preencherEEnviar(fakeResponse(500, {}));
    await enviar(result);
    fetchMock.mockResolvedValueOnce(paginaCom(10));

    await enviar(result);

    expect(result.current.parcelaMudou).toBe(true);
    expect(metodos()).toEqual(['POST', 'GET']);
  });

  it('should not resend when the parcel is no longer open', async () => {
    const result = preencherEEnviar(fakeResponse(500, {}));
    await enviar(result);
    fetchMock.mockResolvedValueOnce(paginaCom(null));

    await enviar(result);

    expect(result.current.parcelaMudou).toBe(true);
    expect(metodos()).toEqual(['POST', 'GET']);
  });

  it('should resend when the reread parcel has not changed', async () => {
    const result = preencherEEnviar(fakeResponse(500, {}));
    await enviar(result);
    fetchMock
      .mockResolvedValueOnce(paginaCom(0))
      .mockResolvedValueOnce(fakeResponse(201, PAGAMENTO_GRAVADO));

    await enviar(result);

    expect(result.current.estadoEnvio).toBe('salvo');
    expect(metodos()).toEqual(['POST', 'GET', 'POST']);
  });

  it('should not resend while the parcel cannot be reread', async () => {
    const result = preencherEEnviar(fakeResponse(500, {}));
    await enviar(result);
    fetchMock.mockRejectedValueOnce(new TypeError('sem rede'));

    await enviar(result);

    expect(result.current.estadoEnvio).toBe('erroConexao');
    expect(metodos()).toEqual(['POST', 'GET']);
  });

  it('should flag the conflict when the API answers 409', async () => {
    const result = preencherEEnviar(fakeResponse(409, { mensagem: 'Conflito' }));

    await enviar(result);

    expect(result.current.conflito).toBe(true);
  });

  it('should give up after the time limit when the API never answers', async () => {
    jest.useFakeTimers();
    const result = preencherEEnviar(fakeResponse(500, {}));
    fetchMock.mockReturnValue(new Promise(() => undefined));
    let envio: Promise<void> = Promise.resolve();
    act(() => {
      envio = result.current.enviar();
    });

    await act(async () => {
      jest.advanceTimersByTime(TEMPO_LIMITE_DO_PAGAMENTO_MS);
      await envio;
    });

    expect(result.current.estadoEnvio).toBe('erroConexao');
    jest.useRealTimers();
  });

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
