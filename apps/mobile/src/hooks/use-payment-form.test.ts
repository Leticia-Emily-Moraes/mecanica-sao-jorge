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
  const { result } = renderHook(() => usePaymentForm({ id: 7 }));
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

const PAGAMENTO_GRAVADO = { id: 1, lancamentoId: 2 };

const chavesEnviadas = (): string[] =>
  fetchMock.mock.calls.map(
    ([, opcoes]) => ((opcoes as RequestInit).headers as Record<string, string>)['Idempotency-Key'],
  );

describe('usePaymentForm', () => {
  it('should resend with the same key when the first answer is lost', async () => {
    const result = preencherEEnviar(fakeResponse(500, {}));
    await enviar(result);
    fetchMock.mockResolvedValueOnce(fakeResponse(201, PAGAMENTO_GRAVADO));

    await enviar(result);

    expect(result.current.estadoEnvio).toBe('salvo');
    const [primeira, segunda] = chavesEnviadas();
    expect(primeira).toMatch(/^[0-9a-f-]{36}$/);
    expect(segunda).toBe(primeira);
  });

  it('should flag the payment as already registered when the API refuses the reused key', async () => {
    const result = preencherEEnviar(
      fakeResponse(422, { codigo: 'CHAVE_IDEMPOTENCIA_REUTILIZADA', mensagem: 'x', erros: [] }),
    );

    await enviar(result);

    expect(result.current.jaRegistrado).toBe(true);
    expect(result.current.regra).toBeNull();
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
