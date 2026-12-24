import { act, fireEvent, screen } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import PartCreateScreen from './part-create-screen';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mockDismissTo = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ dismissTo: mockDismissTo, back: jest.fn() }),
  useNavigation: () => ({ addListener: () => () => undefined, dispatch: jest.fn() }),
}));

const ROTULOS = [
  'Nome da peça *',
  'Código *',
  'Custo (R$) *',
  'Preço de venda (R$) *',
  'Estoque mínimo (un.) *',
  'Quantidade inicial em estoque (un.) *',
] as const;

function preencher(valores: readonly string[]): void {
  ROTULOS.forEach((rotulo, indice) => {
    fireEvent.changeText(screen.getByLabelText(rotulo), valores[indice]);
  });
}

const PECA_VALIDA = ['Filtro de óleo', 'FO-1023', '18,50', '32', '5', '12'] as const;

async function salvar(): Promise<void> {
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: 'Salvar' }));
  });
}

describe('PartCreateScreen', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
    fetchMock = mockFetch();
  });

  it('should show one error per field and send nothing when the form is empty', async () => {
    renderWithSafeArea(<PartCreateScreen />);

    await salvar();

    expect(screen.getByText('Informe o nome da peça')).toBeTruthy();
    expect(screen.getByText('Informe o código da peça')).toBeTruthy();
    expect(screen.getByText('Informe um custo válido')).toBeTruthy();
    expect(screen.getByText('Informe um preço de venda válido')).toBeTruthy();
    expect(screen.getAllByText('Informe um número inteiro maior ou igual a zero.')).toHaveLength(2);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should send numbers and return to the list with the notice when saved', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(201, {
        id: 3,
        nome: 'Filtro de óleo',
        codigo: 'FO-1023',
        custo: 18.5,
        precoVenda: 32,
        quantidadeEstoque: 12,
        estoqueMinimo: 5,
        estoqueBaixo: false,
        ativo: true,
      }),
    );
    renderWithSafeArea(<PartCreateScreen />);
    preencher(PECA_VALIDA);

    await salvar();

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      nome: 'Filtro de óleo',
      codigo: 'FO-1023',
      custo: 18.5,
      precoVenda: 32,
      quantidadeInicial: 12,
      estoqueMinimo: 5,
    });
    expect(mockDismissTo).toHaveBeenCalledWith({
      pathname: '/catalogo',
      params: expect.objectContaining({ aviso: 'pecaCadastrada' }),
    });
  });

  it('should show the duplicate code on the field and keep what was typed', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(409, {
        mensagem: 'recusado',
        erros: [{ campo: 'codigo', chave: 'peca.form.codigo.duplicado' }],
      }),
    );
    renderWithSafeArea(<PartCreateScreen />);
    preencher(PECA_VALIDA);

    await salvar();

    expect(screen.getByText('Código já cadastrado')).toBeTruthy();
    expect(screen.getByLabelText(/^Código \*/).props.value).toBe('FO-1023');
    expect(mockDismissTo).not.toHaveBeenCalled();
  });

  it('should keep the data and warn when the connection fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    renderWithSafeArea(<PartCreateScreen />);
    preencher(PECA_VALIDA);

    await salvar();

    expect(screen.getByText(/Não conseguimos salvar/)).toBeTruthy();
    expect(screen.getByLabelText('Nome da peça *').props.value).toBe('Filtro de óleo');
  });
});
