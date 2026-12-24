import { act, fireEvent, screen } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { mensagemDoErroDoItem } from './item-error-message';
import { OrderAddItemSheet, type OrderAddItemSheetProps } from './order-add-item-sheet';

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

describe('OrderAddItemSheet', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
  });

  function renderizar(props: Partial<OrderAddItemSheetProps> = {}): void {
    renderWithSafeArea(
      <OrderAddItemSheet
        tipo="peca"
        opcao={null}
        quantidade="1"
        faltaEscolher={false}
        quantidadeInvalida={false}
        erro={null}
        salvando={false}
        onEscolher={jest.fn()}
        onQuantidade={jest.fn()}
        onConfirmar={jest.fn()}
        onFechar={jest.fn()}
        {...props}
      />,
    );
  }

  const abrirCatalogo = async (): Promise<void> => {
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: /^Peça \*/ }));
    });
  };

  it('should announce the loading of the catalog', async () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));
    renderizar();

    await abrirCatalogo();

    expect(screen.getByRole('progressbar', { name: 'Carregando o catálogo…' })).toBeTruthy();
  });

  it('should say the catalog is empty', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, pagina([])));
    renderizar();

    await abrirCatalogo();

    expect(await screen.findByText('Nenhuma peça no catálogo.')).toBeTruthy();
  });

  it('should offer to try again when the catalog fails to load', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
    fetchMock.mockResolvedValue(fakeResponse(200, pagina([])));
    renderizar();
    await abrirCatalogo();

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
    });

    expect(screen.getByText('Nenhuma peça no catálogo.')).toBeTruthy();
  });

  it('should go back to the form when the catalog is closed', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, pagina([])));
    renderizar();
    await abrirCatalogo();

    fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));

    expect(screen.getByRole('button', { name: 'Adicionar à OS' })).toBeTruthy();
  });

  it('should hide the frozen value of a part while the quantity is not valid', () => {
    renderizar({ opcao: { id: 8, nome: 'Pastilha', valor: 85 }, quantidade: '' });

    expect(screen.queryByText(/Valor congelado/)).toBeNull();
  });

  it('should label the button as retry after a failure but not after a refusal', () => {
    renderizar({ erro: { tipo: 'falha' } });

    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Adicionar à OS' })).toBeNull();
  });

  it('should block cancel and fields while saving', () => {
    renderizar({ salvando: true });

    expect(screen.getByRole('button', { name: 'Cancelar', disabled: true })).toBeTruthy();
    expect(screen.getByLabelText('Quantidade *').props.editable).toBe(false);
  });
});

describe('mensagemDoErroDoItem', () => {
  it.each([
    ['SERVICO_INATIVO', 'Este item está inativo no catálogo. Escolha outro.'],
    ['PECA_NAO_ENCONTRADA', 'Este item não existe mais. Atualizamos a tela.'],
    ['OS_VALOR_ACIMA_DO_LIMITE', 'O total da OS passaria do limite permitido.'],
    ['OUTRO_CODIGO', 'Mensagem da API'],
  ])('should translate the refusal %s', (codigo, texto) => {
    expect(
      mensagemDoErroDoItem({ tipo: 'recusado', codigo, mensagem: 'Mensagem da API' }, 'peca'),
    ).toBe(texto);
  });

  it('should fall back to the operation text when the API sent no message', () => {
    expect(
      mensagemDoErroDoItem({ tipo: 'recusado', codigo: null, mensagem: null }, 'remocao'),
    ).toBe('Não foi possível remover o item. A OS não foi alterada. Tente de novo.');
  });

  it('should explain a simultaneous write', () => {
    expect(mensagemDoErroDoItem({ tipo: 'conflito' }, 'servico')).toMatch(/^Outra pessoa/);
  });
});
