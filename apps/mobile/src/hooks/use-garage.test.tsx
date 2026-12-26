import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useFocusEffect } from 'expo-router';

import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { useAuth } from './use-auth';
import { useGarage } from './use-garage';

jest.mock('./use-auth');
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));

const LIVRE = { id: 1, numero: 1, veiculo: null, ocupadaDesde: null };
const OCUPADA = {
  ...LIVRE,
  veiculo: { id: 9, modelo: 'Uno', placa: 'ABC1D23' },
  ocupadaDesde: '2026-12-25T10:00:00Z',
};

describe('useGarage', () => {
  let fetchMock: jest.Mock;
  let voltarAoFoco: () => void;

  beforeEach(() => {
    fetchMock = mockFetch();
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
    jest.mocked(useFocusEffect).mockImplementation((efeito) => {
      voltarAoFoco = () => void efeito();
    });
  });

  it('should reload the slots when the screen gets focus again', async () => {
    fetchMock
      .mockResolvedValueOnce(fakeResponse(200, [LIVRE]))
      .mockResolvedValueOnce(fakeResponse(200, [OCUPADA]));
    const { result } = renderHook(() => useGarage());
    await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));

    act(() => voltarAoFoco());
    act(() => voltarAoFoco());

    await waitFor(() =>
      expect(result.current.estado).toMatchObject({ dados: [OCUPADA], atualizando: false }),
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('should keep the applied slot when the reload right after it fails', async () => {
    fetchMock
      .mockResolvedValueOnce(fakeResponse(200, [LIVRE]))
      .mockRejectedValueOnce(new TypeError('sem rede'));
    const { result } = renderHook(() => useGarage());
    await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));

    act(() => {
      result.current.aplicarVaga(OCUPADA);
      result.current.atualizar();
    });

    await waitFor(() => expect(result.current.falhaAoAtualizar).toBe(true));
    expect(result.current.estado).toMatchObject({ dados: [OCUPADA] });
  });
});
