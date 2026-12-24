/**
 * QA da F42 (CRIVO): critérios que `f42-screens-real-api.test.tsx` não cobre,
 * com as TELAS contra a API REAL. Mocks só nas bordas (`expo-router`, `use-auth`,
 * `config/env`). Os 422 e 404 são provocados trocando o id no corpo que sai:
 * quem recusa é a API.
 *
 * Só roda com `qa-f42.local.json` (`{"api","email","senha"}`, não versionado).
 * Exige banco descartável vazio e API com `PATCH /ordens-servico/{id}/status`;
 * os blocos dependem da ordem. Dados fictícios.
 */
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { AccessibilityInfo, StyleSheet } from 'react-native';

import { hojeNaOficina } from '@/formatters/order-date';
import { useAuth } from '@/hooks/use-auth';
import NovaOrdemScreen from '@/screens/order-create/order-create-screen';
import OrdensScreen from '@/screens/order-list/order-list-screen';
import { autenticar } from '@/services/auth-service';
import { criarCliente } from '@/services/clients-service';
import { criarOrdem } from '@/services/orders-service';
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
const mockFoco = jest.fn<void, [() => void]>();
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: () => mockParams,
  useFocusEffect: (efeito: () => void) => mockFoco(efeito),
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
    return {};
  }
}
const CONFIG = lerConfig();
const API = CONFIG.api ?? '';
const mockApi = API;
jest.mock('@/config/env', () => ({ getApiBaseUrl: (): string => mockApi }));

const ESPERA = { timeout: 5000 };
const PAUSA_DA_BUSCA = 700;
const sinal = new AbortController().signal;
const fetchReal = global.fetch;
const SENSIVEIS = {
  cpf: '00000000191',
  telefone: '11987654321',
  email: 'sigilo.qa@exemplo.invalid',
  endereco: 'Rua Ficticia do Sigilo, 123',
};
let token = '';
let chamadas: string[] = [];
let corpos: string[] = [];
let foraDoAr = false;
let reescrever: ((corpo: Record<string, unknown>) => Record<string, unknown>) | null = null;
let cliente = 0;
let outroCliente = 0;
let veiculo = 0;
let veiculoAlheio = 0;

const gets = (trecho: string): string[] =>
  chamadas.filter((chamada) => chamada.startsWith('GET') && chamada.includes(trecho));
const posts = (): string[] => chamadas.filter((chamada) => chamada.startsWith('POST'));
const dormir = (ms: number): Promise<void> =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });

async function novaOrdemNaApi(descricao: string): Promise<number> {
  const corpo = {
    clienteId: cliente,
    veiculoId: veiculo,
    descricaoProblema: descricao,
    previsaoEntrega: '2099-12-31',
  };
  return (await criarOrdem(corpo, token, sinal)).id;
}

async function escolher(campo: RegExp, opcao: string): Promise<void> {
  fireEvent.press(await screen.findByRole('button', { name: campo }, ESPERA));
  fireEvent.press(await screen.findByRole('radio', { name: opcao }, ESPERA));
}

const CAMPO_CLIENTE = /^Cliente \*/;
const CAMPO_VEICULO = /^Veículo \*, Selecione o veículo/;

async function preencher(): Promise<void> {
  await escolher(CAMPO_CLIENTE, 'Cliente Ficticio Gama');
  await escolher(CAMPO_VEICULO, 'QAC3C33 · Modelo QA');
  fireEvent.changeText(screen.getByLabelText('Descrição do problema *'), 'Texto digitado QA');
  fireEvent.changeText(screen.getByLabelText('Previsão de entrega *'), '31122099');
}

async function tocarEmAbrir(): Promise<void> {
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: 'Abrir OS' }));
  });
}

/** Tudo o que a tela mostra ou fala: textos, rótulos e valores dos nós nativos. */
function textoDaTela(no: unknown): string {
  if (typeof no === 'string') return no;
  if (Array.isArray(no)) return no.map(textoDaTela).join(' ');
  if (typeof no !== 'object' || no === null) return '';
  const { props = {}, children } = no as { props?: Record<string, unknown>; children?: unknown };
  const falado = [props.accessibilityLabel, props.value, props.placeholder]
    .filter((valor) => typeof valor === 'string')
    .join(' ');
  return `${falado} ${textoDaTela(children)}`;
}

const descrever = API === '' ? describe.skip : describe;

descrever('F42 QA contra a API real', () => {
  const consoles = (['log', 'info', 'warn', 'error', 'debug'] as const).map((metodo) => ({
    metodo,
    espiao: jest.spyOn(console, metodo),
  }));
  const escrito: string[] = [];

  beforeAll(async () => {
    token = (await autenticar(CONFIG.email ?? '', CONFIG.senha ?? '')).token;
    const entrada = { nome: 'Cliente Ficticio Gama', ...SENSIVEIS };
    cliente = (await criarCliente(entrada, token, sinal)).id;
    outroCliente = (
      await criarCliente(
        { nome: 'Cliente Ficticio Delta', ...SENSIVEIS, cpf: '00000000272', email: '' },
        token,
        sinal,
      )
    ).id;
    const carro = { marca: 'Marca QA', modelo: 'Modelo QA', ano: '2020', cor: '' };
    veiculo = (await criarVeiculo(cliente, { placa: 'QAC3C33', ...carro }, token, sinal)).id;
    veiculoAlheio = (await criarVeiculo(outroCliente, { placa: 'QAD4D44', ...carro }, token, sinal))
      .id;
  });

  beforeEach(() => {
    mockParams = {};
    chamadas = [];
    corpos = [];
    reescrever = null;
    foraDoAr = false;
    jest.clearAllMocks();
    consoles.forEach(({ espiao }) =>
      espiao.mockImplementation((...args) => {
        escrito.push(args.map(String).join(' '));
      }),
    );
    (useAuth as jest.MockedFunction<typeof useAuth>).mockImplementation(
      () =>
        ({ tokenAtual: token, tratarSessaoExpirada: jest.fn() }) as unknown as ReturnType<
          typeof useAuth
        >,
    );
    global.fetch = (async (url: string, init?: RequestInit) => {
      chamadas.push(`${init?.method ?? 'GET'} ${url.replace(API, '')}`);
      if (foraDoAr) throw new TypeError('Network request failed');
      let pedido = init;
      if (reescrever !== null && init?.method === 'POST') {
        const corpo = reescrever(JSON.parse(String(init.body)) as Record<string, unknown>);
        pedido = { ...init, body: JSON.stringify(corpo) };
      }
      const resposta = await fetchReal(url, pedido);
      corpos.push(await resposta.clone().text());
      return resposta;
    }) as typeof fetch;
  });

  afterAll(() => {
    global.fetch = fetchReal;
    consoles.forEach(({ espiao }) => espiao.mockRestore());
  });

  it('should show no CPF, phone, email or address when the client has all of them', async () => {
    await novaOrdemNaApi('Privacidade QA');

    renderWithSafeArea(<OrdensScreen />);
    await screen.findByText('Cliente Ficticio Gama', {}, ESPERA);

    const arvore = textoDaTela(screen.toJSON());
    const resposta = corpos.join('');
    Object.values(SENSIVEIS).forEach((valor) => {
      expect(arvore).not.toContain(valor);
      expect(resposta).not.toContain(valor);
    });
    expect(screen.getByText(/R\$\s0,00/)).toBeTruthy();
  });

  it('should show only the name when the client picker lists clients', async () => {
    renderWithSafeArea(<NovaOrdemScreen />);
    fireEvent.press(await screen.findByRole('button', { name: CAMPO_CLIENTE }, ESPERA));
    await screen.findByRole('radio', { name: 'Cliente Ficticio Gama' }, ESPERA);

    const arvore = textoDaTela(screen.toJSON());
    Object.values(SENSIVEIS).forEach((valor) => expect(arvore).not.toContain(valor));
  });

  it('should call the API once when several keys are typed before the pause', async () => {
    renderWithSafeArea(<OrdensScreen />);
    await screen.findByText('Cliente Ficticio Gama', {}, ESPERA);
    const busca = screen.getByLabelText('Buscar ordens por cliente ou placa');

    for (const parcial of ['q', 'qa', 'qac', 'qac3']) {
      fireEvent.changeText(busca, parcial);
      await dormir(50);
    }
    await dormir(PAUSA_DA_BUSCA);

    expect(gets('q=')).toEqual(['GET /ordens-servico?q=qac3&page=0&size=20']);
  });

  it('should list only the chosen status when a chip is selected', async () => {
    const cancelada = await novaOrdemNaApi('Para cancelar QA');
    const patch = await fetchReal(`${API}/ordens-servico/${cancelada}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'CANCELADA' }),
    });
    expect(patch.status).toBe(200);

    renderWithSafeArea(<OrdensScreen />);
    fireEvent.press(await screen.findByRole('radio', { name: 'Cancelada' }, ESPERA));

    expect(await screen.findByText('CANCELADA', {}, ESPERA)).toBeTruthy();
    expect(screen.queryByText('ABERTA')).toBeNull();
    expect(gets('status=CANCELADA')).toHaveLength(1);
    expect(screen.getByRole('radio', { name: 'Cancelada' }).props.accessibilityState).toMatchObject(
      { checked: true },
    );
  });

  it('should append the next page without repeating when the list reaches the end', async () => {
    for (let indice = 0; indice < 22; indice += 1) {
      await novaOrdemNaApi(`Massa QA ${indice}`);
    }
    renderWithSafeArea(<OrdensScreen />);
    const lista = await screen.findByTestId('order-list', {}, ESPERA);
    // Uma OS nova entre as páginas empurra um item já exibido para a segunda.
    await novaOrdemNaApi('Entrou entre as paginas');

    await act(async () => {
      lista.props.onEndReached();
    });

    await waitFor(() => expect(gets('page=1')).toHaveLength(1), ESPERA);
    await waitFor(
      () => expect(screen.getByTestId('order-list').props.data.length).toBeGreaterThan(20),
      ESPERA,
    );
    const ids = (screen.getByTestId('order-list').props.data as { id: number }[]).map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('should keep what was typed when the API answers 422 for another client vehicle', async () => {
    renderWithSafeArea(<NovaOrdemScreen />);
    await preencher();
    reescrever = (corpo) => ({ ...corpo, veiculoId: veiculoAlheio });

    await tocarEmAbrir();

    expect(
      await screen.findByText('Veículo não pertence ao cliente informado', {}, ESPERA),
    ).toBeTruthy();
    expect(screen.getByDisplayValue('Texto digitado QA')).toBeTruthy();
    expect(screen.getByDisplayValue('31/12/2099')).toBeTruthy();
    expect(mockRouter.dismissTo).not.toHaveBeenCalled();
  });

  it('should show the API message when it answers 404 for a missing client', async () => {
    renderWithSafeArea(<NovaOrdemScreen />);
    await preencher();
    reescrever = (corpo) => ({ ...corpo, clienteId: 999999 });

    await tocarEmAbrir();

    expect(await screen.findByText(/Cliente não encontrado/, {}, ESPERA)).toBeTruthy();
    expect(screen.getByDisplayValue('Texto digitado QA')).toBeTruthy();
  });

  it('should send a single POST when confirm is pressed twice', async () => {
    renderWithSafeArea(<NovaOrdemScreen />);
    await preencher();
    const botao = screen.getByRole('button', { name: 'Abrir OS' });

    await act(async () => {
      fireEvent.press(botao);
      fireEvent.press(botao);
    });

    await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalled(), ESPERA);
    expect(posts()).toEqual(['POST /ordens-servico']);
  });

  it('should announce the confirmation when the list receives the new order notice', async () => {
    const anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    mockParams = { aviso: 'osAberta', avisoId: '1', os: '7' };

    renderWithSafeArea(<OrdensScreen />);

    await waitFor(
      () => expect(anunciar).toHaveBeenCalledWith('OS #0007 aberta com sucesso.'),
      ESPERA,
    );
  });

  // D2 (ESQUADRO), aberto: o campo fica destacado depois de escolhido.
  // `it.failing` passa enquanto o defeito existir; ao corrigir, trocar por `it`.
  it.failing(
    'should drop the highlight when a client is chosen after a refused submit',
    async () => {
      renderWithSafeArea(<NovaOrdemScreen />);
      await screen.findByRole('button', { name: CAMPO_CLIENTE }, ESPERA);
      await tocarEmAbrir();

      await escolher(CAMPO_CLIENTE, 'Cliente Ficticio Gama');

      const [caixa] = screen.getAllByTestId('select-field-box');
      expect(StyleSheet.flatten(caixa.props.style).borderWidth).toBe(1);
    },
  );

  it('should show the new order when the mounted list regains focus', async () => {
    renderWithSafeArea(<OrdensScreen />);
    await screen.findByTestId('order-list', {}, ESPERA);
    const nova = await novaOrdemNaApi('Criada com a lista montada');
    const focar = (): void => mockFoco.mock.calls[mockFoco.mock.calls.length - 1][0]();

    await act(async () => {
      focar(); // o primeiro foco é a carga inicial e é ignorado
      focar();
    });

    expect(
      await screen.findByText(`OS #${String(nova).padStart(4, '0')}`, {}, ESPERA),
    ).toBeTruthy();
  });

  it('should be accepted by the API when the forecast is today at the workshop', async () => {
    const hoje = hojeNaOficina();

    const criada = await criarOrdem(
      {
        clienteId: cliente,
        veiculoId: veiculo,
        descricaoProblema: 'Entrega hoje',
        previsaoEntrega: hoje,
      },
      token,
      sinal,
    );

    expect(criada.status).toBe('ABERTA');
  });

  // Aberto: no iOS só há anúncio com chamada explícita; `accessibilityLiveRegion`
  // é do Android. Ao corrigir, trocar `it.failing` por `it`.
  it.failing('should announce the connection error when the list cannot load', async () => {
    const anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    foraDoAr = true;

    renderWithSafeArea(<OrdensScreen />);
    await screen.findByText('Não foi possível carregar', {}, ESPERA);

    expect(anunciar.mock.calls.flat().join(' ')).toMatch(/Não foi possível|internet/);
  });

  it.failing('should announce the field errors when the submit is refused', async () => {
    const anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    renderWithSafeArea(<NovaOrdemScreen />);
    await screen.findByRole('button', { name: CAMPO_CLIENTE }, ESPERA);

    await tocarEmAbrir();

    expect(anunciar.mock.calls.flat().join(' ')).toMatch(/Corrija|Escolha o cliente/);
  });

  // Aberto: a opção do seletor não tem anel de foco para teclado externo.
  it.failing('should show a focus ring when a picker option receives focus', async () => {
    renderWithSafeArea(<NovaOrdemScreen />);
    fireEvent.press(await screen.findByRole('button', { name: CAMPO_CLIENTE }, ESPERA));
    const opcao = await screen.findByRole('radio', { name: 'Cliente Ficticio Gama' }, ESPERA);
    const estilo = (): string =>
      JSON.stringify(
        StyleSheet.flatten(
          screen.getByRole('radio', { name: 'Cliente Ficticio Gama' }).props.style,
        ),
      );
    const semFoco = estilo();

    fireEvent(opcao, 'focus');

    expect(estilo()).not.toBe(semFoco);
  });

  it('should write nothing to the console when the flows above run', () => {
    const texto = escrito.join('\n');

    [
      ...Object.values(SENSIVEIS),
      'Cliente Ficticio',
      'QAC3C33',
      'Texto digitado QA',
      token,
    ].forEach((valor) => expect(texto).not.toContain(valor));
  });
});
