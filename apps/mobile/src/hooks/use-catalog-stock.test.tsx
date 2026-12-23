import { act, renderHook, waitFor } from '@testing-library/react-native';

import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { useAuth } from './use-auth';
import { useNewPartForm } from './use-parts';
import { useServiceForm } from './use-service-catalog';
import { useMovementForm, useStockHistory } from './use-stock-movements';

jest.mock('./use-auth');
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));

const tratarSessaoExpirada = jest.fn(async () => undefined);

const SERVICO = {
  id: 7,
  nome: 'Alinhamento',
  valorPadraoMaoObra: 120,
  tempoEstimadoHoras: 1.5,
  ativo: true,
};
const PECA = { id: 2, codigo: 'FO-100' };

function recusa(status: 400 | 409, campo?: string, chave?: string): Response {
  return fakeResponse(status, {
    mensagem: 'recusado',
    erros: campo === undefined ? [] : [{ campo, chave }],
  });
}

describe('hooks de catálogo e estoque', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    tratarSessaoExpirada.mockClear();
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada,
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
  });

  function corpo(indice: number): unknown {
    return JSON.parse(String((fetchMock.mock.calls[indice] as [string, RequestInit])[1].body));
  }

  describe('useServiceForm', () => {
    it('should send one request when submitted twice', async () => {
      fetchMock.mockResolvedValue(fakeResponse(200, SERVICO));
      const { result } = renderHook(() => useServiceForm(SERVICO));

      await act(async () => {
        await Promise.all([result.current.enviar(), result.current.enviar()]);
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(result.current.estadoEnvio).toBe('salvo');
    });

    it('should send ativo false when inactivating', async () => {
      fetchMock.mockResolvedValue(fakeResponse(200, { ...SERVICO, ativo: false }));
      const { result } = renderHook(() => useServiceForm(SERVICO));

      await act(() => result.current.enviar({ ativo: false }));

      expect(corpo(0)).toMatchObject({ nome: 'Alinhamento', ativo: false });
    });

    it('should keep the typed data when the name is duplicated', async () => {
      fetchMock.mockResolvedValue(recusa(409, 'nome', 'servico.form.nome.duplicado'));
      const { result } = renderHook(() => useServiceForm(SERVICO));
      act(() => result.current.alterar('nome', 'Freios'));

      await act(() => result.current.enviar());

      expect(result.current.estadoEnvio).toBe('erroValidacao');
      expect(result.current.errosDeCampo).toEqual({ nome: 'servico.form.nome.duplicado' });
      expect(result.current.valores.nome).toBe('Freios');
    });

    it.each([
      ['a concurrent write', () => Promise.resolve(recusa(409))],
      ['a server error', () => Promise.resolve(fakeResponse(500, {}))],
      ['no network', () => Promise.reject(new TypeError('offline'))],
    ])('should be a retryable failure when there is %s', async (_caso, resposta) => {
      fetchMock.mockImplementation(resposta);
      const { result } = renderHook(() => useServiceForm(SERVICO));

      await act(() => result.current.enviar());

      expect(result.current.estadoEnvio).toBe('erroConexao');
      expect(result.current.errosDeCampo).toEqual({});
    });

    it('should report not found when the service no longer exists', async () => {
      fetchMock.mockResolvedValue(fakeResponse(404, {}));
      const { result } = renderHook(() => useServiceForm(SERVICO));

      await act(() => result.current.enviar());

      expect(result.current.estadoEnvio).toBe('naoEncontrado');
    });
  });

  describe('useNewPartForm', () => {
    it('should call nothing when the form is invalid', async () => {
      const { result } = renderHook(() => useNewPartForm());

      await act(() => result.current.enviar());

      expect(fetchMock).not.toHaveBeenCalled();
      expect(result.current.recusas).toBe(1);
      expect(result.current.errosDeCampo.codigo).toBe('peca.form.codigo.obrigatorio');
    });
  });

  describe('useMovementForm', () => {
    const INSUFICIENTE = 'movimentacao.form.quantidade.insuficiente';

    async function registrarSaida(): Promise<ReturnType<typeof useMovementForm>> {
      const { result } = renderHook(() => useMovementForm(PECA));
      act(() => {
        result.current.alterar('tipo', 'SAIDA');
        result.current.alterar('quantidade', '5');
        result.current.alterar('motivo', 'Venda');
      });
      await act(() => result.current.enviar());
      return result.current;
    }

    it('should refuse without calling the API when no type is chosen', async () => {
      const { result } = renderHook(() => useMovementForm(PECA));
      act(() => {
        result.current.alterar('quantidade', '1');
        result.current.alterar('motivo', 'Compra');
      });

      await act(() => result.current.enviar());

      expect(result.current.valores.tipo).toBeNull();
      expect(result.current.errosDeCampo.tipo).toBe('movimentacao.form.tipo.obrigatorio');
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('should flag a concurrent write when the API answers 409 without fields', async () => {
      fetchMock.mockResolvedValue(recusa(409));

      const formulario = await registrarSaida();

      expect(formulario.gravacaoSimultanea).toBe(true);
      expect(formulario.estadoEnvio).toBe('erroConexao');
    });

    it('should reread the balance when the stock is insufficient', async () => {
      fetchMock
        .mockResolvedValueOnce(recusa(400, 'quantidade', INSUFICIENTE))
        .mockResolvedValueOnce(
          fakeResponse(200, {
            itens: [
              {
                id: 2,
                nome: 'Filtro',
                codigo: 'FO-100',
                precoVenda: 25,
                quantidadeEstoque: 3,
                estoqueMinimo: 5,
                estoqueBaixo: true,
              },
            ],
            pagina: 0,
            tamanho: 20,
            totalItens: 1,
            totalPaginas: 1,
          }),
        );

      const formulario = await registrarSaida();

      expect(formulario.saldoDisponivel).toBe(3);
      expect(formulario.errosDeCampo.quantidade).toBe(INSUFICIENTE);
      expect(formulario.valores.quantidade).toBe('5');
    });

    it('should keep the refusal without number when rereading fails', async () => {
      fetchMock
        .mockResolvedValueOnce(recusa(400, 'quantidade', INSUFICIENTE))
        .mockRejectedValueOnce(new TypeError('offline'));

      const formulario = await registrarSaida();

      expect(formulario.saldoDisponivel).toBeNull();
      expect(formulario.estadoEnvio).toBe('erroValidacao');
    });

    it('should end the session when the API answers 401', async () => {
      fetchMock.mockResolvedValue(fakeResponse(401, {}));

      const formulario = await registrarSaida();

      expect(tratarSessaoExpirada).toHaveBeenCalledTimes(1);
      expect(formulario.estadoEnvio).toBe('idle');
    });

    it('should not resend by itself when the connection drops', async () => {
      fetchMock.mockRejectedValue(new TypeError('offline'));

      const formulario = await registrarSaida();

      expect(formulario.estadoEnvio).toBe('erroConexao');
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('useStockHistory', () => {
    it('should end as not found without calling the API when the id is invalid', async () => {
      const { result } = renderHook(() => useStockHistory(null));

      await waitFor(() =>
        expect(result.current.estado).toEqual({ tipo: 'erroConexao', naoEncontrado: true }),
      );
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('should be empty when the part has no movement', async () => {
      fetchMock.mockResolvedValue(
        fakeResponse(200, { itens: [], pagina: 0, tamanho: 20, totalItens: 0, totalPaginas: 0 }),
      );

      const { result } = renderHook(() => useStockHistory(2));

      await waitFor(() => expect(result.current.estado).toEqual({ tipo: 'vazio' }));
    });
  });
});
