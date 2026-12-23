import { act, fireEvent, screen } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { selecionarServico } from '@/navigation/selected-catalog-item';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import ServiceEditScreen from './service-edit-screen';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mockDismissTo = jest.fn();
let mockServicoId = '1';
jest.mock('expo-router', () => ({
  useRouter: () => ({ dismissTo: mockDismissTo, back: jest.fn() }),
  useLocalSearchParams: () => ({ servicoId: mockServicoId }),
  useNavigation: () => ({ addListener: () => () => undefined, dispatch: jest.fn() }),
}));

const SERVICO = {
  id: 1,
  nome: 'Alinhamento QA',
  valorPadraoMaoObra: 1234.5,
  tempoEstimadoHoras: 1.5,
  ativo: true,
};

describe('ServiceEditScreen', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockServicoId = '1';
    selecionarServico(SERVICO);
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
  });

  it('should send nothing when the inactivation is cancelled', () => {
    renderWithSafeArea(<ServiceEditScreen />);

    fireEvent.press(screen.getByRole('switch', { name: 'Situação do serviço: Ativo' }));
    expect(screen.getByText('Inativar este serviço?')).toBeTruthy();
    // O primeiro "Voltar" é o do cabeçalho; o último é o do diálogo.
    fireEvent.press(screen.getAllByRole('button', { name: 'Voltar' }).at(-1)!);

    expect(screen.queryByText('Inativar este serviço?')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should send the whole service as inactive when the inactivation is confirmed', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, { ...SERVICO, ativo: false }));
    renderWithSafeArea(<ServiceEditScreen />);

    fireEvent.press(screen.getByRole('switch'));
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Inativar serviço' }));
    });

    expect(fetchMock.mock.calls[0][1].method).toBe('PUT');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      nome: 'Alinhamento QA',
      ativo: false,
    });
    expect(mockDismissTo).toHaveBeenCalled();
  });

  it('should reactivate at once, without dialog, when the service is inactive', async () => {
    selecionarServico({ ...SERVICO, ativo: false });
    fetchMock.mockResolvedValue(fakeResponse(200, SERVICO));
    renderWithSafeArea(<ServiceEditScreen />);

    expect(screen.getByText('Este serviço está inativo.')).toBeTruthy();
    await act(async () => {
      fireEvent.press(screen.getByRole('switch'));
    });

    expect(screen.queryByText('Inativar este serviço?')).toBeNull();
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ ativo: true });
  });

  it('should show not found when the service no longer exists on save', async () => {
    fetchMock.mockResolvedValue(fakeResponse(404, {}));
    renderWithSafeArea(<ServiceEditScreen />);

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }));
    });

    expect(screen.getByText('Registro não encontrado')).toBeTruthy();
  });

  it('should not call the API when the route id has no selected service', () => {
    mockServicoId = 'abc';

    renderWithSafeArea(<ServiceEditScreen />);
    fireEvent.press(screen.getByRole('button', { name: 'Voltar para o catálogo' }));

    expect(mockDismissTo).toHaveBeenCalledWith('/catalogo');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
