import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { useAuth } from '@/hooks/use-auth';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';
import { spyConsole } from '@/test-utils/spy-console';

import OrdemStatusScreen from './order-status-screen';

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

const tratarSessaoExpirada = jest.fn(async () => undefined);

const ORDEM = {
  id: 207,
  status: 'EM_ANDAMENTO',
  dataAbertura: '2026-12-20T13:00:00Z',
  previsaoEntrega: '2026-12-28',
  descricaoProblema: 'Ruido ficticio',
  cliente: { id: 1, nome: 'Cliente Ficticio' },
  veiculo: { id: 2, placa: 'ABC1D23', marca: 'VW', modelo: 'Gol' },
  itensServico: [],
  itensPecas: [],
  subtotalServicos: 0,
  subtotalPecas: 0,
  desconto: 0,
  valorTotal: 0,
};

const OPCOES = ['AGUARDANDO_PECA', 'FINALIZADA', 'CANCELADA'];

type Resposta = () => Promise<Response>;

const ok =
  (corpo: unknown): Resposta =>
  () =>
    Promise.resolve(fakeResponse(200, corpo));
const falha =
  (status: number, corpo: unknown): Resposta =>
  () =>
    Promise.resolve(fakeResponse(status, corpo));
const semRede: Resposta = () => Promise.reject(new TypeError('Network request failed'));

describe('OrdemStatusScreen', () => {
  let fetchMock: jest.Mock;
  let ordem: Resposta;
  let transicoes: Resposta;
  let patch: Resposta;

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada,
    } as unknown as ReturnType<typeof useAuth>);
    ordem = ok(ORDEM);
    transicoes = ok(OPCOES);
    patch = ok({ ...ORDEM, status: 'FINALIZADA' });
    fetchMock = mockFetch();
    fetchMock.mockImplementation((url: string, init?: RequestInit) => {
      if (init?.method === 'PATCH') {
        return patch();
      }
      return url.endsWith('/transicoes') ? transicoes() : ordem();
    });
  });

  const gravacoes = (): unknown[] =>
    fetchMock.mock.calls
      .filter(([, init]) => (init as RequestInit | undefined)?.method === 'PATCH')
      .map(([, init]) => JSON.parse(String((init as RequestInit).body)) as unknown);

  async function abrir(): Promise<void> {
    renderWithSafeArea(<OrdemStatusScreen />);
    await screen.findAllByRole('radio');
  }

  const escolher = (nome: RegExp): void => {
    fireEvent.press(screen.getByRole('radio', { name: nome }));
  };
  const tocar = (name: string): void => {
    fireEvent.press(screen.getByRole('button', { name }));
  };

  it('should announce loading while the options are fetched', () => {
    transicoes = () => new Promise(() => undefined);

    renderWithSafeArea(<OrdemStatusScreen />);

    expect(screen.getByRole('progressbar', { name: 'Carregando opções de status…' })).toBeTruthy();
  });

  it('should offer only the statuses the API sends', async () => {
    await abrir();

    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByRole('radio', { name: /^Aguardando peça\./ })).toBeTruthy();
    expect(screen.queryByRole('radio', { name: /^Entregue/ })).toBeNull();
    expect(screen.getByLabelText('OS #0207, status atual: Em andamento')).toBeTruthy();
  });

  it('should ask for a choice and not call the API when nothing is selected', async () => {
    const anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    await abrir();

    tocar('Confirmar transição');

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(anunciar).toHaveBeenCalledWith('Escolha o próximo status.');
    expect(gravacoes()).toEqual([]);
  });

  it('should send one change and return to the detail when confirmed twice in a row', async () => {
    await abrir();
    escolher(/^Finalizada/);

    await act(async () => {
      tocar('Confirmar transição');
      tocar('Confirmar transição');
    });

    expect(gravacoes()).toEqual([{ status: 'FINALIZADA' }]);
    expect(mockDismissTo).toHaveBeenCalledTimes(1);
    expect(mockDismissTo).toHaveBeenCalledWith({
      pathname: '/ordens-servico/[ordemId]',
      params: expect.objectContaining({
        ordemId: '207',
        aviso: 'statusAlterado',
        statusNovo: 'FINALIZADA',
      }),
    });
  });

  it.each([
    ['the header arrow', 0],
    ['the footer button', 1],
  ])('should not call the API when the cancellation is abandoned by %s', async (_nome, indice) => {
    await abrir();
    escolher(/^Cancelada/);
    tocar('Confirmar transição');

    expect(screen.getByText('Cancelar OS')).toBeTruthy();
    expect(screen.getByText(/^Cancelar encerra a OS/)).toBeTruthy();
    fireEvent.press(screen.getAllByRole('button', { name: 'Voltar' })[indice]!);

    expect(screen.getByRole('radio', { name: /^Cancelada/ })).toBeTruthy();
    expect(mockBack).not.toHaveBeenCalled();
    expect(gravacoes()).toEqual([]);
    expect(mockDismissTo).not.toHaveBeenCalled();
  });

  it('should write no personal data or token to the log when the change fails', async () => {
    const lerLog = spyConsole();
    patch = () => Promise.reject(new TypeError('Network request failed'));
    await abrir();
    escolher(/^Finalizada/);

    await act(async () => {
      tocar('Confirmar transição');
    });

    expect(gravacoes()).toEqual([{ status: 'FINALIZADA' }]);
    expect(lerLog()).not.toMatch(
      new RegExp([ORDEM.cliente.nome, ORDEM.veiculo.placa, 'token-de-teste'].join('|')),
    );
  });

  it('should cancel the order only after the second confirmation', async () => {
    patch = ok({ ...ORDEM, status: 'CANCELADA' });
    await abrir();
    escolher(/^Cancelada/);
    tocar('Confirmar transição');

    await act(async () => tocar('Confirmar'));

    expect(gravacoes()).toEqual([{ status: 'CANCELADA' }]);
    expect(mockDismissTo).toHaveBeenCalled();
  });

  it('should show the reason and reload the options when the change is refused', async () => {
    patch = falha(422, { codigo: 'OS_TRANSICAO_INVALIDA', mensagem: 'Transicao invalida' });
    await abrir();
    escolher(/^Finalizada/);
    transicoes = ok(['CANCELADA']);

    await act(async () => tocar('Confirmar transição'));

    expect(
      screen.getByText('Essa mudança de status não é mais permitida. Atualizamos as opções.'),
    ).toBeTruthy();
    await waitFor(() => expect(screen.getAllByRole('radio')).toHaveLength(1));
    expect(screen.getByRole('radio', { checked: false })).toBeTruthy();
    expect(mockDismissTo).not.toHaveBeenCalled();
  });

  it('should keep the choice and allow retrying when the network fails', async () => {
    patch = semRede;
    await abrir();
    escolher(/^Finalizada/);

    await act(async () => tocar('Confirmar transição'));

    expect(screen.getByText(/^Não foi possível alterar o status\./)).toBeTruthy();
    expect(screen.getByRole('radio', { checked: true })).toBeTruthy();
    patch = ok({ ...ORDEM, status: 'FINALIZADA' });
    await act(async () => tocar('Tentar novamente'));
    expect(mockDismissTo).toHaveBeenCalled();
  });

  it('should treat it as done when the answer is lost but the status changed', async () => {
    patch = semRede;
    await abrir();
    escolher(/^Finalizada/);
    ordem = ok({ ...ORDEM, status: 'FINALIZADA' });

    await act(async () => tocar('Confirmar transição'));

    expect(mockDismissTo).toHaveBeenCalled();
  });

  it('should warn about a concurrent change on 409', async () => {
    patch = falha(409, {
      codigo: 'GRAVACAO_SIMULTANEA',
      mensagem: 'Conflito de gravacao simultanea',
      erros: [],
    });
    await abrir();
    escolher(/^Finalizada/);

    await act(async () => tocar('Confirmar transição'));

    expect(screen.getByText(/^Outra pessoa alterou esta OS\./)).toBeTruthy();
  });

  it('should show only the way back when there is no next status', async () => {
    ordem = ok({ ...ORDEM, status: 'ENTREGUE' });
    transicoes = ok([]);

    renderWithSafeArea(<OrdemStatusScreen />);

    expect(await screen.findByText(/^Esta OS foi entregue/)).toBeTruthy();
    expect(screen.queryByRole('radio')).toBeNull();
    tocar('Voltar para a OS');
    expect(mockBack).toHaveBeenCalled();
  });

  // QA F55, defeito aberto: o aviso de "sem próximo status" diz "entregue" também
  // para OS cancelada. Quando corrigir o texto, trocar `it.failing` por `it`.
  it.failing('should not say the order was delivered when it was cancelled', async () => {
    ordem = ok({ ...ORDEM, status: 'CANCELADA' });
    transicoes = ok([]);

    renderWithSafeArea(<OrdemStatusScreen />);
    await screen.findByRole('button', { name: 'Voltar para a OS' });

    expect(screen.queryByText(/foi entregue/)).toBeNull();
  });

  it('should say the order was not found when the API answers 404', async () => {
    ordem = falha(404, { codigo: 'ORDEM_SERVICO_NAO_ENCONTRADA', mensagem: 'nao existe' });
    transicoes = ordem;

    renderWithSafeArea(<OrdemStatusScreen />);

    expect(await screen.findByText('OS não encontrada')).toBeTruthy();
  });

  it('should offer to try again when the options cannot be loaded', async () => {
    transicoes = semRede;
    renderWithSafeArea(<OrdemStatusScreen />);
    await screen.findByText('Não foi possível carregar as opções de status.');
    transicoes = ok(OPCOES);

    tocar('Tentar novamente');

    expect(await screen.findAllByRole('radio')).toHaveLength(3);
  });

  it('should drop the session when the change answers 401', async () => {
    patch = falha(401, { codigo: 'NAO_AUTENTICADO' });
    await abrir();
    escolher(/^Finalizada/);

    await act(async () => tocar('Confirmar transição'));

    expect(tratarSessaoExpirada).toHaveBeenCalled();
    expect(mockDismissTo).not.toHaveBeenCalled();
  });
});
