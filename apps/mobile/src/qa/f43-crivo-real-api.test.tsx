/**
 * QA da F43 (CRIVO), ajustes da revisão humana contra a API REAL: filtro por tipo paginado,
 * lançamento manual pela tela, regras do servidor, parcela de origem e falha de rede.
 *
 * Só roda com `qa-f43.local.json` contendo `"carga":"revisao"`. Banco descartável com a OS
 * #0001, a parcela 2 de 4 paga por um pagamento com lançamento, e mais 24 entradas e 22 saídas
 * manuais fictícias de 2026. Os testes dependem da ordem e alteram os dados.
 */
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import type { EffectCallback } from 'react';

import { formatarDia, hojeNaOficina } from '@/formatters/order-date';
import { useAuth } from '@/hooks/use-auth';
import LancamentoScreen from '@/screens/entry-detail/entry-detail-screen';
import NovoLancamentoScreen from '@/screens/entry-create/entry-create-screen';
import FinanceiroScreen from '@/screens/finance/finance-screen';
import { listarLancamentos } from '@/services/financeiro-service';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mockRouter = {
  push: jest.fn(),
  back: jest.fn(),
  replace: jest.fn(),
  dismissTo: jest.fn(),
  setParams: jest.fn(),
  canGoBack: jest.fn(() => true),
};
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return {
    Redirect: () => null,
    useRouter: () => mockRouter,
    useNavigation: () => ({ addListener: () => () => undefined, dispatch: jest.fn() }),
    useLocalSearchParams: () => mockParams,
    useFocusEffect: (efeito: EffectCallback) => useEffect(efeito, [efeito]),
  };
});

interface ConfigQa {
  readonly api?: string;
  readonly email?: string;
  readonly senha?: string;
  readonly carga?: string;
}

function lerConfig(): ConfigQa {
  try {
    return jest.requireActual<ConfigQa>('./qa-f43.local.json');
  } catch {
    return {};
  }
}
const CONFIG = lerConfig();
const API = CONFIG.carga === 'revisao' ? (CONFIG.api ?? '') : '';
let mockBase = '';
jest.mock('@/config/env', () => ({ getApiBaseUrl: (): string => mockBase }));

const ESPERA = { timeout: 5000 };
const FORA_DO_AR = 'http://127.0.0.1:1/api/v1';
const sinal = new AbortController().signal;
const fetchReal = global.fetch;
const tratarSessaoExpirada = jest.fn(async () => undefined);
let token = '';
let tokenEmUso = '';
let chamadas: string[] = [];
let corpos: Record<string, unknown>[] = [];
let logs: unknown[] = [];

interface ItemDaLista {
  readonly id: number;
  readonly tipo: 'ENTRADA' | 'SAIDA';
  readonly data: string;
}

const itens = (): ItemDaLista[] => screen.getByTestId('entry-list').props.data as ItemDaLista[];
const total = async (): Promise<number> =>
  (await listarLancamentos({ page: 0 }, token, sinal)).totalItens;

async function abrirLancamentos(contagem: RegExp | string): Promise<void> {
  renderWithSafeArea(<FinanceiroScreen />);
  fireEvent.press(screen.getByRole('tab', { name: 'Lançamentos' }));
  await screen.findByText(contagem, {}, ESPERA);
}

async function escolherTipo(rotulo: string, contagem: string): Promise<void> {
  fireEvent.press(screen.getByRole('radio', { name: rotulo }));
  await screen.findByText(contagem, {}, ESPERA);
}

async function carregarTudo(esperado: number): Promise<void> {
  await act(async () => {
    fireEvent(screen.getByTestId('entry-list'), 'endReached');
  });
  await waitFor(() => expect(itens()).toHaveLength(esperado), ESPERA);
}

async function tocar(nome: string): Promise<void> {
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: nome }));
  });
}

function preencher(tipo: 'Entrada' | 'Saída', valor: string, descricao: string, data: string) {
  fireEvent.press(screen.getByRole('radio', { name: tipo }));
  fireEvent.changeText(screen.getByLabelText(/^Valor/), valor);
  fireEvent.changeText(screen.getByLabelText(/^Descrição/), descricao);
  fireEvent.changeText(screen.getByLabelText(/^Data/), data);
}

async function postar(
  corpo: unknown,
  cabecalhos: Record<string, string> = {},
): Promise<{ status: number; texto: string }> {
  const resposta = await fetchReal(`${API}/financeiro`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...cabecalhos,
    },
    body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  });
  return { status: resposta.status, texto: await resposta.text() };
}

const valido = { tipo: 'SAIDA', valor: 10, descricao: 'Ficticio servidor', data: '2026-01-05' };

const suite = API ? describe : describe.skip;

suite('F43 revisão humana contra a API real', () => {
  beforeAll(async () => {
    mockBase = API;
    const resposta = await fetchReal(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: CONFIG.email, senha: CONFIG.senha }),
    });
    token = ((await resposta.json()) as { token: string }).token;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockBase = API;
    mockParams = {};
    chamadas = [];
    corpos = [];
    logs = [];
    tokenEmUso = token;
    for (const metodo of ['log', 'info', 'warn', 'error', 'debug'] as const) {
      jest.spyOn(console, metodo).mockImplementation((...args: unknown[]) => {
        logs.push(args);
      });
    }
    (useAuth as jest.MockedFunction<typeof useAuth>).mockImplementation(
      () =>
        ({ tokenAtual: tokenEmUso, tratarSessaoExpirada }) as unknown as ReturnType<typeof useAuth>,
    );
    global.fetch = ((entrada: RequestInfo | URL, init?: RequestInit) => {
      chamadas.push(`${init?.method ?? 'GET'} ${String(entrada).replace(API, '')}`);
      if (init?.method === 'POST') {
        corpos.push(JSON.parse(String(init.body)) as Record<string, unknown>);
      }
      return fetchReal(entrada, init);
    }) as typeof fetch;
  });

  afterEach(() => {
    global.fetch = fetchReal;
    jest.restoreAllMocks();
  });

  it('should filter by type on the server across pages when the filter changes', async () => {
    await abrirLancamentos('47 lançamentos');

    await escolherTipo('Entrada', '25 lançamentos');
    await carregarTudo(25);
    expect(itens().every((item) => item.tipo === 'ENTRADA')).toBe(true);

    await escolherTipo('Saída', '22 lançamentos');
    await carregarTudo(22);
    expect(itens().every((item) => item.tipo === 'SAIDA')).toBe(true);

    await escolherTipo('Todos', '47 lançamentos');
    expect(chamadas).toContain('GET /financeiro?tipo=ENTRADA&page=1&size=20');
    expect(chamadas).toContain('GET /financeiro?tipo=SAIDA&page=1&size=20');
  });

  it('should combine type and period when both filters are applied', async () => {
    await abrirLancamentos('47 lançamentos');
    fireEvent.changeText(screen.getByLabelText('De'), '01/05/2026');
    fireEvent.changeText(screen.getByLabelText('Até'), '31/05/2026');
    await tocar('Aplicar período');
    await screen.findByText(/^\d+ lançamentos$/, {}, ESPERA);

    fireEvent.press(screen.getByRole('radio', { name: 'Saída' }));

    await waitFor(
      () =>
        expect(chamadas.at(-1)).toBe(
          'GET /financeiro?tipo=SAIDA&dataInicio=2026-05-01&dataFim=2026-05-31&page=0&size=20',
        ),
      ESPERA,
    );
    await waitFor(() => expect(itens().length).toBeGreaterThan(0), ESPERA);
    expect(itens().every((i) => i.tipo === 'SAIDA' && i.data.startsWith('2026-05'))).toBe(true);
  });

  it('should not keep the previous list when the filter changes with the API down', async () => {
    await abrirLancamentos('47 lançamentos');
    mockBase = FORA_DO_AR;

    fireEvent.press(screen.getByRole('radio', { name: 'Saída' }));

    expect(await screen.findByText('Não foi possível carregar', {}, ESPERA)).toBeTruthy();
    expect(itens()).toHaveLength(0);
    mockBase = API;
    await tocar('Tentar novamente');
    expect(await screen.findByText('22 lançamentos', {}, ESPERA)).toBeTruthy();
  });

  it('should flag the four fields and send nothing when the manual entry is empty', async () => {
    renderWithSafeArea(<NovoLancamentoScreen />);

    await tocar('Salvar lançamento');

    for (const texto of [
      'Escolha entrada ou saída.',
      'Informe um valor válido.',
      'Informe a descrição.',
      'Informe uma data válida.',
    ]) {
      expect(screen.getByText(texto)).toBeTruthy();
    }
    expect(corpos).toHaveLength(0);
  });

  it.each(['0', '-5', '1,234', 'abc', '100000000'])(
    'should send nothing when the manual value is "%s"',
    async (valor) => {
      renderWithSafeArea(<NovoLancamentoScreen />);
      preencher('Saída', valor, 'Ficticio', '05/01/2026');

      await tocar('Salvar lançamento');

      expect(screen.getByText('Informe um valor válido.')).toBeTruthy();
      expect(corpos).toHaveLength(0);
    },
  );

  it('should send one request without origin and list it when saved twice quickly', async () => {
    const antes = await total();
    renderWithSafeArea(<NovoLancamentoScreen />);
    preencher('Saída', '1.234,56', '  Conta ficticia QA  ', formatarDia(hojeNaOficina()));

    await act(async () => {
      const botao = screen.getByRole('button', { name: 'Salvar lançamento' });
      fireEvent.press(botao);
      fireEvent.press(botao);
    });
    await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalledTimes(1), ESPERA);

    expect(corpos).toEqual([
      { tipo: 'SAIDA', valor: 1234.56, descricao: 'Conta ficticia QA', data: hojeNaOficina() },
    ]);
    expect(await total()).toBe(antes + 1);
    screen.unmount();
    await abrirLancamentos(`${antes + 1} lançamentos`);
    expect(screen.getByText('Conta ficticia QA')).toBeTruthy();
    expect(logs.join(' ')).not.toContain('Conta ficticia QA');
  });

  it('should record one manual entry when the response is lost and the user retries', async () => {
    const antes = await total();
    renderWithSafeArea(<NovoLancamentoScreen />);
    preencher('Entrada', '33,00', 'Resposta perdida', '05/01/2026');
    const registrar = global.fetch;
    global.fetch = (async (entrada: RequestInfo | URL, init?: RequestInit) => {
      await registrar(entrada, init);
      throw new TypeError('Network request failed');
    }) as typeof fetch;
    await tocar('Salvar lançamento');
    await screen.findByText(/Seus dados foram mantidos/, {}, ESPERA);
    expect(screen.getByDisplayValue('Resposta perdida')).toBeTruthy();
    global.fetch = registrar;

    await tocar('Tentar novamente');

    await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalled(), ESPERA);
    expect(await total()).toBe(antes + 1);
  });

  it('should warn and write nothing when data changes after a lost response', async () => {
    const antes = await total();
    renderWithSafeArea(<NovoLancamentoScreen />);
    preencher('Entrada', '44,00', 'Primeira versao', '05/01/2026');
    const registrar = global.fetch;
    global.fetch = (async (entrada: RequestInfo | URL, init?: RequestInit) => {
      await registrar(entrada, init);
      throw new TypeError('Network request failed');
    }) as typeof fetch;
    await tocar('Salvar lançamento');
    await screen.findByText(/Seus dados foram mantidos/, {}, ESPERA);
    global.fetch = registrar;
    fireEvent.changeText(screen.getByLabelText(/^Valor/), '45,00');

    await tocar('Tentar novamente');

    expect(await screen.findByText(/já salvou este lançamento/, {}, ESPERA)).toBeTruthy();
    expect(await total()).toBe(antes + 1);
  });

  it('should end the session and write nothing when the manual entry gets 401', async () => {
    const antes = await total();
    tokenEmUso = 'token-invalido';
    renderWithSafeArea(<NovoLancamentoScreen />);
    preencher('Entrada', '5,00', 'Sem sessao', '05/01/2026');

    await tocar('Salvar lançamento');

    await waitFor(() => expect(tratarSessaoExpirada).toHaveBeenCalled(), ESPERA);
    expect(await total()).toBe(antes);
  });

  it.each([
    ['zero', { ...valido, valor: 0 }],
    ['negative', { ...valido, valor: -1 }],
    ['three decimals', { ...valido, valor: 1.234 }],
    ['text value', { ...valido, valor: '10' }],
    ['no value', { ...valido, valor: undefined }],
    ['bad type', { ...valido, tipo: 'OUTRO' }],
    ['no type', { ...valido, tipo: undefined }],
    ['blank description', { ...valido, descricao: '   ' }],
    ['long description', { ...valido, descricao: 'x'.repeat(256) }],
    ['future date', { ...valido, data: '2099-01-01' }],
    ['impossible date', { ...valido, data: '2026-02-30' }],
    ['broken JSON', '{"tipo":'],
  ])('should answer 400 and write nothing when the body has %s', async (_nome, corpo) => {
    const antes = await total();

    const { status } = await postar(corpo);

    expect(status).toBe(400);
    expect(await total()).toBe(antes);
  });

  it('should require a token and a well formed idempotency key on the server', async () => {
    const antes = await total();

    expect((await postar(valido, { Authorization: '' })).status).toBe(401);
    expect((await postar(valido, { 'Idempotency-Key': "1' OR '1'='1" })).status).toBe(400);
    expect(await total()).toBe(antes);
  });

  it('should ignore order and payment links when the client forges them', async () => {
    const { status, texto } = await postar({ ...valido, ordemServicoId: 1, pagamentoId: 1 });

    expect(status).toBe(201);
    const criado = JSON.parse(texto) as { id: number };
    const resposta = await fetchReal(`${API}/financeiro/${criado.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(((await resposta.json()) as { origem: unknown }).origem).toBeNull();
  });

  it('should show the source installment without edit actions on a payment entry', async () => {
    const pagina = await listarLancamentos({ page: 0, dataFim: '2025-12-31' }, token, sinal);
    mockParams = { lancamentoId: String(pagina.itens[0].id) };

    renderWithSafeArea(<LancamentoScreen />);

    expect(await screen.findByText('2 de 4', {}, ESPERA)).toBeTruthy();
    expect(screen.getByText('Pagamento da OS')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /editar|excluir|estornar/i })).toBeNull();
    for (const method of ['PUT', 'PATCH', 'DELETE']) {
      const resposta = await fetchReal(`${API}/financeiro/${pagina.itens[0].id}`, {
        method,
        headers: { Authorization: `Bearer ${token}` },
      });
      expect([403, 404, 405]).toContain(resposta.status);
    }
  });
});
