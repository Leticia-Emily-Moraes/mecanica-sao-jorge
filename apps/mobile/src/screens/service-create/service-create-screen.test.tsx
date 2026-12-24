import { act, fireEvent, screen } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import ServiceCreateScreen from './service-create-screen';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mockDismissTo = jest.fn();
const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ dismissTo: mockDismissTo, back: mockBack }),
  useNavigation: () => ({ addListener: () => () => undefined, dispatch: jest.fn() }),
}));

function preencher(nome: string, valor: string, tempo: string): void {
  fireEvent.changeText(screen.getByLabelText('Nome do serviço *'), nome);
  fireEvent.changeText(screen.getByLabelText('Valor da mão de obra (R$) *'), valor);
  fireEvent.changeText(screen.getByLabelText('Tempo estimado em horas *'), tempo);
}

async function salvar(): Promise<void> {
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: 'Salvar' }));
  });
}

describe('ServiceCreateScreen', () => {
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
    renderWithSafeArea(<ServiceCreateScreen />);

    await salvar();

    expect(screen.getByText('Informe o nome do serviço')).toBeTruthy();
    expect(screen.getByText('Informe um valor válido (maior que zero)')).toBeTruthy();
    expect(screen.getByText('Informe um tempo em horas maior que zero')).toBeTruthy();
    expect(screen.getByText('Revise os campos destacados.')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should send the service and return to the list with the notice when saved', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(201, {
        id: 9,
        nome: 'Troca de óleo',
        valorPadraoMaoObra: 80,
        tempoEstimadoHoras: 1.5,
        ativo: true,
      }),
    );
    renderWithSafeArea(<ServiceCreateScreen />);
    preencher('Troca de óleo', '80', '1,5');

    await salvar();

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ nome: 'Troca de óleo' });
    expect(mockDismissTo).toHaveBeenCalledWith({
      pathname: '/catalogo',
      params: expect.objectContaining({ aviso: 'servicoCadastrado' }),
    });
  });

  it('should show the duplicate name on the field and keep what was typed', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(409, {
        mensagem: 'recusado',
        erros: [{ campo: 'nome', chave: 'servico.form.nome.duplicado' }],
      }),
    );
    renderWithSafeArea(<ServiceCreateScreen />);
    preencher('Alinhamento QA', '80', '1');

    await salvar();

    expect(screen.getByLabelText(/^Nome do serviço \*/).props.value).toBe('Alinhamento QA');
    expect(screen.getByText('Já existe um serviço com este nome.')).toBeTruthy();
    expect(mockDismissTo).not.toHaveBeenCalled();
  });

  it('should keep the data and warn when the connection fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    renderWithSafeArea(<ServiceCreateScreen />);
    preencher('Troca de óleo', '80', '1');

    await salvar();

    expect(screen.getByText(/Não conseguimos salvar/)).toBeTruthy();
    expect(screen.getByLabelText('Nome do serviço *').props.value).toBe('Troca de óleo');
  });

  it('should send only once when save is pressed twice', async () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));
    renderWithSafeArea(<ServiceCreateScreen />);
    preencher('Troca de óleo', '80', '1');

    await salvar();
    fireEvent.press(screen.getByRole('button', { name: 'Salvar' }));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Salvando…')).toBeTruthy();
  });
});
