/**
 * QA da F43: telas de Financeiro contra a API REAL (Spring Boot + MySQL).
 *
 * Só roda com `qa-f43.local.json` (`{"api","email","senha"}`, não versionado) e usuário
 * fictício. Exige banco descartável com a OS #0001 e três parcelas: 1 paga, 2 de
 * R$ 150,00 vencida com R$ 50,00 pagos, 3 pendente. Os blocos dependem da ordem e
 * alteram os dados: recarregar o banco antes de repetir.
 *
 * Mocks só nas bordas: `expo-router`, `use-auth` (token do login real) e `config/env`.
 */
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import type { EffectCallback } from 'react';

import { hojeNaOficina, formatarDia } from '@/formatters/order-date';
import { useAuth } from '@/hooks/use-auth';
import { selecionarParcela } from '@/navigation/selected-parcel';
import LancamentoScreen from '@/screens/entry-detail/entry-detail-screen';
import FinanceiroScreen from '@/screens/finance/finance-screen';
import PagamentoScreen from '@/screens/parcel-payment/parcel-payment-screen';
import { listarLancamentos } from '@/services/financeiro-service';
import { listarParcelas } from '@/services/parcelas-service';
import { fakeParcel } from '@/test-utils/fake-parcel';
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
}

function lerConfig(): ConfigQa {
  try {
    return jest.requireActual<ConfigQa>('./qa-f43.local.json');
  } catch {
    return {};
  }
}
const CONFIG = lerConfig();
const API = CONFIG.api ?? '';
let mockBase = '';
jest.mock('@/config/env', () => ({ getApiBaseUrl: (): string => mockBase }));

const ESPERA = { timeout: 5000 };
const sinal = new AbortController().signal;
const fetchReal = global.fetch;
const tratarSessaoExpirada = jest.fn(async () => undefined);
let token = '';
let tokenEmUso = '';
let chamadas: string[] = [];
let logs: string[] = [];

function caminhos(): string[] {
  return chamadas.map((chamada) => chamada.replace(API, ''));
}

async function tocar(nome: string | RegExp): Promise<void> {
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: nome }));
  });
}

async function abrirPagamento(numeroParcela: number): Promise<void> {
  const pagina = await listarParcelas({ page: 0 }, token, sinal);
  const parcela = pagina.itens.find((item) => item.numeroParcela === numeroParcela);
  if (!parcela) throw new Error(`parcela ausente: ${numeroParcela}`);
  selecionarParcela(parcela);
  mockParams = { parcelaId: String(parcela.id) };
  renderWithSafeArea(<PagamentoScreen />);
}

async function pagar(valor: string): Promise<void> {
  fireEvent.changeText(screen.getByLabelText(/^Valor do pagamento/), valor);
  fireEvent.press(screen.getByRole('radio', { name: 'Pix' }));
  await tocar('Registrar pagamento');
}

async function abrirLancamentos(): Promise<void> {
  renderWithSafeArea(<FinanceiroScreen />);
  fireEvent.press(screen.getByRole('tab', { name: 'Lançamentos' }));
  await screen.findByText('Aplicar período', {}, ESPERA);
}

async function aplicarPeriodo(de: string, ate: string): Promise<void> {
  fireEvent.changeText(screen.getByLabelText('De'), de);
  fireEvent.changeText(screen.getByLabelText('Até'), ate);
  await tocar('Aplicar período');
}

const cartoes = (): number =>
  screen.queryAllByRole('button', { name: /^(Entrada, mais|Saída, menos)/ }).length;

const suite = API ? describe : describe.skip;

suite('F43 telas contra a API real', () => {
  beforeAll(async () => {
    mockBase = API;
    const resposta = await fetchReal(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: CONFIG.email, senha: CONFIG.senha }),
    });
    token = ((await resposta.json()) as { token: string }).token;
    expect(token).toBeTruthy();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockBase = API;
    mockParams = {};
    chamadas = [];
    logs = [];
    tokenEmUso = token;
    (useAuth as jest.MockedFunction<typeof useAuth>).mockImplementation(
      () =>
        ({ tokenAtual: tokenEmUso, tratarSessaoExpirada }) as unknown as ReturnType<typeof useAuth>,
    );
    global.fetch = ((entrada: RequestInfo | URL, init?: RequestInit) => {
      chamadas.push(`${init?.method ?? 'GET'} ${String(entrada)}`);
      return fetchReal(entrada, init);
    }) as typeof fetch;
    for (const metodo of ['log', 'info', 'warn', 'error', 'debug'] as const) {
      jest.spyOn(console, metodo).mockImplementation((...args: unknown[]) => {
        logs.push(args.map(String).join(' '));
      });
    }
  });

  afterEach(() => {
    global.fetch = fetchReal;
    const saida = logs.join('\n');
    jest.restoreAllMocks();
    expect(saida).not.toContain(token);
    expect(saida).not.toContain('Cliente Ficticio');
  });

  it('should list the open parcels and filter the overdue one in the API', async () => {
    renderWithSafeArea(<FinanceiroScreen />);
    expect(await screen.findByText('2 parcelas', {}, ESPERA)).toBeTruthy();
    expect(screen.getByText('OS #0001 · Parcela 2 de 3')).toBeTruthy();
    expect(screen.getByText('Atrasada')).toBeTruthy();

    fireEvent.press(screen.getByText('Atrasadas'));

    expect(await screen.findByText('1 parcela', {}, ESPERA)).toBeTruthy();
    expect(caminhos()).toContain('GET /parcelas?status=ATRASADO&page=0&size=20');
  });

  it('should show the API refusal when the value exceeds the balance', async () => {
    await abrirPagamento(2);

    await pagar('500');

    expect(await screen.findByText(/excede o saldo/i, {}, ESPERA)).toBeTruthy();
    expect(screen.getByDisplayValue('500')).toBeTruthy();
    expect(mockRouter.dismissTo).not.toHaveBeenCalled();
  });

  it.each([
    ['partial', '40,50', 59.5],
    ['full', '59,50', 0],
  ])('should register a %s payment and reread the balance', async (_tipo, valor, saldo) => {
    await abrirPagamento(2);

    await pagar(valor);

    await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalledTimes(1), ESPERA);
    const todas = await listarParcelas(
      { status: saldo === 0 ? 'PAGO' : 'ATRASADO', page: 0 },
      token,
      sinal,
    );
    expect(todas.itens.find((item) => item.numeroParcela === 2)?.saldo).toBe(saldo);
  });

  it('should list entries, filter by period and refuse an inverted period', async () => {
    await abrirLancamentos();
    await waitFor(() => expect(cartoes()).toBe(6), ESPERA);
    const hoje = formatarDia(hojeNaOficina());

    await aplicarPeriodo(hoje, hoje);

    await waitFor(() => expect(cartoes()).toBe(2), ESPERA);
    expect(caminhos().at(-1)).toContain(`dataInicio=${hojeNaOficina()}&dataFim=${hojeNaOficina()}`);
    const antes = chamadas.length;

    await aplicarPeriodo(hoje, '01/01/2020');

    expect(screen.getByText(/Data final não pode ser anterior à inicial/)).toBeTruthy();
    expect(chamadas).toHaveLength(antes);
    expect(cartoes()).toBe(2);
  });

  it('should show the detail of a payment entry and of a manual one', async () => {
    const pagina = await listarLancamentos({ page: 0 }, token, sinal);
    const dePagamento = pagina.itens.find((item) => item.pagamentoId !== null);
    const manual = pagina.itens.find((item) => item.pagamentoId === null);

    mockParams = { lancamentoId: String(dePagamento?.id) };
    renderWithSafeArea(<LancamentoScreen />);
    expect(await screen.findByText('Pagamento da OS', {}, ESPERA)).toBeTruthy();
    await tocar('Abrir ordem de serviço 0001');
    expect(mockRouter.push).toHaveBeenCalledWith('/ordens-servico/1');
    screen.unmount();

    mockParams = { lancamentoId: String(manual?.id) };
    renderWithSafeArea(<LancamentoScreen />);
    expect(await screen.findByText('Saída (−)', {}, ESPERA)).toBeTruthy();
    expect(screen.queryByText('Pagamento da OS')).toBeNull();
  });

  it('should report a missing entry and a missing parcel', async () => {
    mockParams = { lancamentoId: '999999' };
    renderWithSafeArea(<LancamentoScreen />);
    expect(await screen.findByText('Lançamento não encontrado', {}, ESPERA)).toBeTruthy();
    screen.unmount();

    selecionarParcela(fakeParcel({ id: 999999 }));
    mockParams = { parcelaId: '999999' };
    renderWithSafeArea(<PagamentoScreen />);
    await pagar('10');

    expect(await screen.findByText('Parcela não encontrada', {}, ESPERA)).toBeTruthy();
  });

  it('should end the session and show no data when the API answers 401', async () => {
    tokenEmUso = 'token-invalido';

    renderWithSafeArea(<FinanceiroScreen />);

    await waitFor(() => expect(tratarSessaoExpirada).toHaveBeenCalled(), ESPERA);
    expect(screen.queryByText(/Cliente Ficticio/)).toBeNull();
  });
});
