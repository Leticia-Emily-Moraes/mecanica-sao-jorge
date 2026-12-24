/**
 * QA da F42: as TELAS de OS contra a API REAL (Spring Boot + MySQL), sem mock de fetch.
 *
 * Só roda com `qa-f42.local.json` (`{"api","email","senha"}`, não versionado) ou
 * `QA_F42_*`, com usuário fictício. Exige banco descartável SEM ordens de serviço;
 * os blocos dependem da ordem. Mocks só nas bordas: `expo-router`, `use-auth`
 * (token do login real) e `config/env`. Dados fictícios.
 */
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import NovaOrdemScreen from '@/screens/order-create/order-create-screen';
import OrdensScreen from '@/screens/order-list/order-list-screen';
import { autenticar } from '@/services/auth-service';
import { criarCliente } from '@/services/clients-service';
import { listarVeiculosParaOs } from '@/services/order-options-service';
import { criarOrdem, listarOrdens } from '@/services/orders-service';
import { criarVeiculo } from '@/services/vehicles-service';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mockRouter = {
  push: jest.fn(),
  back: jest.fn(),
  replace: jest.fn(),
  dismissTo: jest.fn(),
  canGoBack: (): boolean => true,
};
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: () => mockParams,
  useFocusEffect: jest.fn(),
}));

interface ConfigQa {
  readonly api?: string;
  readonly email?: string;
  readonly senha?: string;
}

function lerConfig(): ConfigQa {
  try {
    return jest.requireActual<ConfigQa>('./qa-f42.local.json');
  } catch {
    return {
      api: process.env.QA_F42_API,
      email: process.env.QA_F42_EMAIL,
      senha: process.env.QA_F42_SENHA,
    };
  }
}
const CONFIG = lerConfig();
const API = CONFIG.api ?? '';
let mockBase = API;
jest.mock('@/config/env', () => ({ getApiBaseUrl: (): string => mockBase }));

/** Pausa de digitação (400 ms) mais a ida à API real. */
const ESPERA = { timeout: 5000 };
const sinal = new AbortController().signal;
const fetchReal = global.fetch;
const tratarSessaoExpirada = jest.fn(async () => undefined);
let token = '';
let tokenDaTela = '';
let chamadas: string[] = [];
let clienteA = 0;
let clienteB = 0;
let veiculoA = 0;
let veiculoB = 0;

const posts = (): string[] => chamadas.filter((chamada) => chamada.startsWith('POST'));

async function novoCliente(nome: string, cpf: string): Promise<number> {
  const entrada = { nome, cpf, telefone: '11900000000', email: '', endereco: '' };
  return (await criarCliente(entrada, token, sinal)).id;
}

async function novoVeiculo(clienteId: number, placa: string): Promise<number> {
  const entrada = { placa, marca: 'Marca QA', modelo: 'Modelo QA', ano: '2020', cor: '' };
  return (await criarVeiculo(clienteId, entrada, token, sinal)).id;
}

async function escolher(campo: RegExp, opcao: string): Promise<void> {
  fireEvent.press(await screen.findByRole('button', { name: campo }, ESPERA));
  fireEvent.press(await screen.findByRole('radio', { name: opcao }, ESPERA));
}

/** Os veículos vêm da API: o campo só abre quando mostra o convite de escolha. */
const CAMPO_CLIENTE = /^Cliente \*/;
const CAMPO_VEICULO = /^Veículo \*, Selecione o veículo/;

async function abrirOs(): Promise<void> {
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: 'Abrir OS' }));
  });
}

const descrever = API === '' ? describe.skip : describe;

descrever('F42 contra a API real', () => {
  beforeAll(async () => {
    token = (await autenticar(CONFIG.email ?? '', CONFIG.senha ?? '')).token;
  });

  beforeEach(() => {
    mockBase = API;
    mockParams = {};
    tokenDaTela = token;
    chamadas = [];
    jest.clearAllMocks();
    (useAuth as jest.MockedFunction<typeof useAuth>).mockImplementation(
      () =>
        ({ tokenAtual: tokenDaTela, tratarSessaoExpirada }) as unknown as ReturnType<
          typeof useAuth
        >,
    );
    global.fetch = (async (url: string, init?: RequestInit) => {
      chamadas.push(`${init?.method ?? 'GET'} ${url.replace(mockBase, '')}`);
      return fetchReal(url, init);
    }) as typeof fetch;
  });

  afterAll(() => {
    global.fetch = fetchReal;
  });

  it('should show the empty state when there is no order yet', async () => {
    renderWithSafeArea(<OrdensScreen />);

    expect(await screen.findByText('Nenhuma ordem de serviço', {}, ESPERA)).toBeTruthy();
    expect(chamadas).toEqual(['GET /ordens-servico?page=0&size=20']);
  });

  it('should open an order through the create screen and list it', async () => {
    clienteA = await novoCliente('Cliente Ficticio Alfa', '00000000001');
    clienteB = await novoCliente('Cliente Ficticio Beta', '00000000002');
    veiculoA = await novoVeiculo(clienteA, 'QAA1A11');
    veiculoB = await novoVeiculo(clienteB, 'QAB2B22');

    renderWithSafeArea(<NovaOrdemScreen />);
    await escolher(CAMPO_CLIENTE, 'Cliente Ficticio Alfa');
    await escolher(CAMPO_VEICULO, 'QAA1A11 · Modelo QA');
    fireEvent.changeText(screen.getByLabelText('Descrição do problema *'), 'Barulho ficticio');
    fireEvent.changeText(screen.getByLabelText('Previsão de entrega *'), '31122099');
    await abrirOs();

    await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalled(), ESPERA);
    expect(posts().filter((c) => c === 'POST /ordens-servico')).toHaveLength(1);
    screen.unmount();

    renderWithSafeArea(<OrdensScreen />);
    expect(await screen.findByText('Cliente Ficticio Alfa', {}, ESPERA)).toBeTruthy();
    expect(screen.getByText('ABERTA')).toBeTruthy();
    expect(screen.getByText('QAA1A11 Modelo QA · 31/12/2099')).toBeTruthy();
  });

  it('should filter by status and search by plate and client name', async () => {
    renderWithSafeArea(<OrdensScreen />);
    fireEvent.press(await screen.findByRole('radio', { name: 'Cancelada' }, ESPERA));
    expect(await screen.findByText('Nenhuma OS cancelada', {}, ESPERA)).toBeTruthy();

    fireEvent.press(screen.getByRole('radio', { name: 'Aberta' }));
    expect(await screen.findByText('Cliente Ficticio Alfa', {}, ESPERA)).toBeTruthy();

    const busca = screen.getByLabelText('Buscar ordens por cliente ou placa');
    fireEvent.changeText(busca, 'QAA1');
    await waitFor(() => expect(chamadas.join()).toContain('q=QAA1'), ESPERA);
    expect(await screen.findByText('Cliente Ficticio Alfa', {}, ESPERA)).toBeTruthy();

    fireEvent.changeText(busca, 'ninguem');
    expect(await screen.findByText('Nenhuma OS para “ninguem”', {}, ESPERA)).toBeTruthy();
  });

  it('should refuse a past date on the screen without sending anything', async () => {
    renderWithSafeArea(<NovaOrdemScreen />);
    await escolher(CAMPO_CLIENTE, 'Cliente Ficticio Alfa');
    await escolher(CAMPO_VEICULO, 'QAA1A11 · Modelo QA');
    fireEvent.changeText(screen.getByLabelText('Previsão de entrega *'), '01012020');
    await abrirOs();

    expect(screen.getByText('Informe a descrição do problema.')).toBeTruthy();
    expect(screen.getByText(/^A previsão não pode ser anterior a hoje/)).toBeTruthy();
    expect(posts()).toHaveLength(0);
  });

  it('should convert the API refusals into typed errors', async () => {
    const corpo = { descricaoProblema: 'Teste ficticio', previsaoEntrega: '2099-12-31' };

    await expect(
      criarOrdem({ ...corpo, clienteId: clienteA, veiculoId: veiculoB }, token, sinal),
    ).rejects.toMatchObject({ name: 'RegraDeNegocioError' });
    await expect(
      criarOrdem({ ...corpo, clienteId: 999999, veiculoId: veiculoA }, token, sinal),
    ).rejects.toMatchObject({ name: 'RecursoNaoEncontradoError' });
    await expect(
      criarOrdem(
        { ...corpo, clienteId: clienteA, veiculoId: veiculoA, previsaoEntrega: '2020-01-01' },
        token,
        sinal,
      ),
    ).rejects.toMatchObject({ name: 'ErroDeValidacaoError' });
    await expect(listarVeiculosParaOs(clienteB, token, sinal)).resolves.toEqual([
      { id: veiculoB, placa: 'QAB2B22', modelo: 'Modelo QA' },
    ]);
  });

  it('should paginate without repeating orders', async () => {
    for (let indice = 0; indice < 21; indice += 1) {
      await criarOrdem(
        {
          clienteId: clienteB,
          veiculoId: veiculoB,
          descricaoProblema: `Massa ficticia ${indice}`,
          previsaoEntrega: '2099-12-31',
        },
        token,
        sinal,
      );
    }

    const primeira = await listarOrdens({ page: 0 }, token, sinal);
    const segunda = await listarOrdens({ page: 1 }, token, sinal);
    const ids = [...primeira.itens, ...segunda.itens].map((ordem) => ordem.id);

    expect(primeira.itens).toHaveLength(20);
    expect(new Set(ids).size).toBe(primeira.totalItens);
  });

  it('should end the session when the token is refused', async () => {
    tokenDaTela = 'token-invalido';

    renderWithSafeArea(<OrdensScreen />);

    await waitFor(() => expect(tratarSessaoExpirada).toHaveBeenCalled(), ESPERA);
    expect(screen.queryByText(/Cliente Ficticio/)).toBeNull();
  });

  it('should show the connection error and recover on retry', async () => {
    mockBase = 'http://127.0.0.1:1/api/v1';
    renderWithSafeArea(<OrdensScreen />);
    const tentar = await screen.findByRole('button', { name: 'Tentar novamente' }, ESPERA);

    mockBase = API;
    fireEvent.press(tentar);

    expect((await screen.findAllByText(/Cliente Ficticio/, {}, ESPERA)).length).toBeGreaterThan(0);
  });
});
