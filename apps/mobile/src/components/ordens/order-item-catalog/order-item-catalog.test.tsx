import { act, fireEvent, screen } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { OrderItemCatalog } from './order-item-catalog';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));

const pagina = (itens: readonly unknown[]): unknown => ({
  itens,
  pagina: 0,
  tamanho: 20,
  totalItens: itens.length,
  totalPaginas: 1,
});

describe('OrderItemCatalog', () => {
  let fetchMock: jest.Mock;
  const onSelect = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
  });

  async function renderizar(): Promise<void> {
    renderWithSafeArea(
      <OrderItemCatalog tipo="servico" selectedId={null} onSelect={onSelect} onClose={jest.fn()} />,
    );
    await act(async () => undefined);
  }

  it('should hand the chosen option when a row is pressed', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(
        200,
        pagina([
          { id: 5, nome: 'Freios', valorPadraoMaoObra: 90, tempoEstimadoHoras: 1, ativo: true },
        ]),
      ),
    );
    await renderizar();

    fireEvent.press(screen.getByRole('radio', { name: /^Freios/ }));

    expect(onSelect).toHaveBeenCalledWith({ id: 5, nome: 'Freios', valor: 90 });
  });

  it('should say the catalog is empty when there is no active service', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, pagina([])));

    await renderizar();

    expect(screen.getByText('Nenhum serviço ativo no catálogo.')).toBeTruthy();
  });

  it('should offer to try again when the catalog cannot be loaded', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));

    await renderizar();

    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
  });
});
