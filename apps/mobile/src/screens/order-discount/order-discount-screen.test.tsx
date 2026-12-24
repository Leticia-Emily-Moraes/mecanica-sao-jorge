import { act, fireEvent, screen } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';
import { spyConsole } from '@/test-utils/spy-console';

import OrdemDescontoScreen from './order-discount-screen';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mockBack = jest.fn();
const mockDismissTo = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({
    back: mockBack,
    replace: jest.fn(),
    canGoBack: () => true,
    dismissTo: mockDismissTo,
  }),
  useLocalSearchParams: () => ({ ordemId: '207' }),
  useFocusEffect: jest.fn(),
}));

const ORDEM = {
  id: 207,
  status: 'EM_ANDAMENTO',
  dataAbertura: '2026-12-20T13:00:00Z',
  previsaoEntrega: null,
  descricaoProblema: 'Ruido ficticio',
  cliente: { id: 1, nome: 'Cliente Ficticio' },
  veiculo: { id: 2, placa: 'ABC1D23', marca: 'VW', modelo: 'Gol' },
  itensServico: [
    { id: 11, servicoId: 3, nome: 'Revisao', valorCobrado: 500, quantidade: 1, subtotal: 500 },
  ],
  itensPecas: [],
  subtotalServicos: 500,
  subtotalPecas: 0,
  desconto: 0,
  valorTotal: 500,
};

type Resposta = () => Promise<Response>;

const com =
  (status: number, corpo: unknown): Resposta =>
  () =>
    Promise.resolve(fakeResponse(status, corpo));
const semRede: Resposta = () => Promise.reject(new TypeError('Network request failed'));

describe('OrdemDescontoScreen', () => {
  let fetchMock: jest.Mock;
  let ordem: Resposta;
  let patch: Resposta;
  const tratarSessaoExpirada = jest.fn(async () => undefined);

  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada,
    } as unknown as ReturnType<typeof useAuth>);
    ordem = com(200, ORDEM);
    patch = com(200, { ...ORDEM, desconto: 50, valorTotal: 450 });
    fetchMock = mockFetch();
    fetchMock.mockImplementation((_url: string, init: RequestInit) =>
      init.method === 'PATCH' ? patch() : ordem(),
    );
  });

  const gravacoes = (): readonly string[] =>
    (fetchMock.mock.calls as [string, RequestInit][])
      .filter(([, init]) => init.method === 'PATCH')
      .map(([, init]) => String(init.body));

  async function abrir(): Promise<void> {
    renderWithSafeArea(<OrdemDescontoScreen />);
    await act(async () => undefined);
  }

  const campo = () => screen.getByLabelText(/^Desconto \(R\$\)/);
  const salvar = async (name = 'Salvar desconto'): Promise<void> => {
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name }));
    });
  };

  it('should send the typed value and go back with the success notice', async () => {
    await abrir();
    expect(campo().props.value).toBe('0,00');
    fireEvent.changeText(campo(), '50,00');

    await salvar();

    expect(gravacoes()).toEqual(['{"desconto":50}']);
    expect(mockDismissTo).toHaveBeenCalledWith({
      pathname: '/ordens-servico/[ordemId]',
      params: expect.objectContaining({ ordemId: '207', aviso: 'descontoSalvo' }),
    });
  });

  it('should send zero when the field is empty', async () => {
    patch = com(200, ORDEM);
    await abrir();
    fireEvent.changeText(campo(), '');

    await salvar();

    expect(gravacoes()).toEqual(['{"desconto":0}']);
  });

  it.each([
    ['-50', 'Informe um valor igual ou maior que zero, com até 2 casas.'],
    ['600', /^O desconto não pode ser maior que R\$\s500,00\.$/],
  ])('should show the field error and call nothing for "%s"', async (texto, mensagem) => {
    await abrir();
    fireEvent.changeText(campo(), texto);

    await salvar();

    expect(screen.getByText(mensagem)).toBeTruthy();
    expect(screen.getByLabelText(/^Total: R\$\s500,00$/)).toBeTruthy();
    expect(gravacoes()).toEqual([]);
  });

  it('should send only one request when save is pressed twice', async () => {
    patch = () => new Promise(() => undefined);
    await abrir();
    fireEvent.changeText(campo(), '50');
    const botao = screen.getByRole('button', { name: 'Salvar desconto' });

    await act(async () => {
      fireEvent.press(botao);
      fireEvent.press(botao);
    });

    expect(gravacoes()).toHaveLength(1);
  });

  it('should keep the value and offer to try again when saving fails', async () => {
    patch = semRede;
    await abrir();
    fireEvent.changeText(campo(), '50');

    await salvar();

    expect(screen.getByText(/^Não foi possível salvar o desconto/)).toBeTruthy();
    expect(campo().props.value).toBe('50');
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
    expect(mockDismissTo).not.toHaveBeenCalled();
  });

  it('should write no personal data or token to the log when saving fails', async () => {
    const lerLog = spyConsole();
    patch = semRede;
    await abrir();
    fireEvent.changeText(campo(), '50');

    await salvar();

    expect(lerLog()).not.toMatch(/Ficticio|ABC1D23|token-de-teste/);
  });

  it('should show the limit when the API says the discount exceeds the items', async () => {
    patch = com(422, { codigo: 'OS_DESCONTO_MAIOR_QUE_ITENS', mensagem: 'x' });
    await abrir();
    fireEvent.changeText(campo(), '50');

    await salvar();

    expect(screen.getByText(/^O desconto não pode ser maior que/)).toBeTruthy();
  });

  it('should explain when the order stopped accepting changes', async () => {
    patch = com(409, { codigo: 'OS_STATUS_NAO_EDITAVEL', mensagem: 'x', erros: [] });
    await abrir();
    fireEvent.changeText(campo(), '50');

    await salvar();

    expect(screen.getByText(/^O status da OS mudou/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Salvar desconto' })).toBeNull();
  });

  it('should drop the session when saving receives 401', async () => {
    patch = com(401, {});
    await abrir();
    fireEvent.changeText(campo(), '50');

    await salvar();

    expect(tratarSessaoExpirada).toHaveBeenCalled();
    expect(mockDismissTo).not.toHaveBeenCalled();
  });

  it('should offer no form when the order is finished', async () => {
    ordem = com(200, { ...ORDEM, status: 'FINALIZADA' });

    await abrir();

    expect(screen.queryByRole('button', { name: 'Salvar desconto' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Voltar para a OS' })).toBeTruthy();
  });

  it('should say the order was not found when the API answers 404', async () => {
    ordem = com(404, { codigo: 'ORDEM_SERVICO_NAO_ENCONTRADA', mensagem: 'x' });

    await abrir();

    expect(screen.getByText('OS não encontrada')).toBeTruthy();
  });
});
