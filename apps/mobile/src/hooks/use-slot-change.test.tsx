import { act, renderHook } from '@testing-library/react-native';

import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { useAuth } from './use-auth';
import { type Desfecho, useOccupySlot, useReleaseSlot } from './use-slot-change';

jest.mock('./use-auth');

const VAGA = {
  id: 2,
  numero: 2,
  veiculo: { id: 9, modelo: 'Uno', placa: 'ABC1D23' },
  ocupadaDesde: '2026-12-25T10:00:00Z',
};

describe('useOccupySlot', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = mockFetch();
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
  });

  it('should send a single request when submitted twice in a row', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, VAGA));
    const { result } = renderHook(() => useOccupySlot());

    let desfechos: ReadonlyArray<Desfecho<unknown>> = [];
    await act(async () => {
      desfechos = await Promise.all([result.current.enviar(2, 9), result.current.enviar(2, 9)]);
    });

    expect(desfechos.map(({ tipo }) => tipo)).toEqual(['feito', 'ignorado']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('should allow sending again after a connection failure', async () => {
    fetchMock
      .mockRejectedValueOnce(new TypeError('sem rede'))
      .mockResolvedValueOnce(fakeResponse(200, VAGA));
    const { result } = renderHook(() => useOccupySlot());

    await act(async () => {
      expect(await result.current.enviar(2, 9)).toEqual({ tipo: 'falhou' });
    });
    expect(result.current.falhou).toBe(true);

    await act(async () => {
      expect((await result.current.enviar(2, 9)).tipo).toBe('feito');
    });
    expect(result.current.falhou).toBe(false);
  });

  it('should report the refusal without flagging a failure when the API answers 409', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(409, { codigo: 'VAGA_OCUPADA', mensagem: 'ocupada', erros: [] }),
    );
    const { result } = renderHook(() => useOccupySlot());

    await act(async () => {
      expect(await result.current.enviar(2, 9)).toEqual({
        tipo: 'recusado',
        recusa: 'vagaOcupada',
      });
    });
    expect(result.current.falhou).toBe(false);
  });
});

describe('useReleaseSlot', () => {
  beforeEach(() => {
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
  });

  it('should send a single request when submitted twice in a row', async () => {
    const fetchMock = mockFetch();
    fetchMock.mockResolvedValue(fakeResponse(204, undefined));
    const { result } = renderHook(() => useReleaseSlot());

    await act(async () => {
      await Promise.all([result.current.enviar(2), result.current.enviar(2)]);
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
