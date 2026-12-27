/**
 * QA da F43 (CRIVO): o que `f43-real-api.test.tsx` não cobre, contra a API REAL.
 *
 * Só roda com `qa-f43.local.json` contendo `"carga":"quatro"`. Banco descartável com a OS #0001 e
 * cinco parcelas: 1 paga, 2 de R$ 150,00 vencida com R$ 50,00 pagos, 3 e 5 pendentes de
 * R$ 150,00, 4 de R$ 200,00 a vencer com R$ 80,00 pagos; quatro pagamentos ou lançamentos
 * anteriores a hoje. Os testes dependem da ordem e alteram os dados.
 *
 * `it.failing` marca defeito aberto: quando for corrigido, o teste passa a falhar e deve
 * virar `it`.
 */
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import type { EffectCallback } from 'react';

import { useAuth } from '@/hooks/use-auth';
import { selecionarParcela } from '@/navigation/selected-parcel';
import FinanceiroScreen from '@/screens/finance/finance-screen';
import PagamentoScreen from '@/screens/parcel-payment/parcel-payment-screen';
import { listarLancamentos } from '@/services/financeiro-service';
import { listarParcelas, registrarPagamento } from '@/services/parcelas-service';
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
const API = CONFIG.carga === 'quatro' ? (CONFIG.api ?? '') : '';
let mockBase = '';
jest.mock('@/config/env', () => ({ getApiBaseUrl: (): string => mockBase }));

const ESPERA = { timeout: 5000 };
const sinal = new AbortController().signal;
const fetchReal = global.fetch;
const tratarSessaoExpirada = jest.fn(async () => undefined);
let token = '';
let tokenEmUso = '';
let envios: { readonly url: string; readonly corpo: unknown }[] = [];
let chamadas: string[] = [];

async function tocar(nome: string | RegExp): Promise<void> {
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: nome }));
  });
}

async function parcelaDaApi(numero: number) {
  for (const status of [undefined, 'PAGO'] as const) {
    const pagina = await listarParcelas({ status, page: 0 }, token, sinal);
    const parcela = pagina.itens.find((item) => item.numeroParcela === numero);
    if (parcela) return parcela;
  }
  throw new Error(`parcela ausente: ${numero}`);
}

async function abrirPagamento(numero: number): Promise<void> {
  const parcela = await parcelaDaApi(numero);
  selecionarParcela(parcela);
  mockParams = { parcelaId: String(parcela.id) };
  renderWithSafeArea(<PagamentoScreen />);
}

const campoValor = () => screen.getByLabelText(/^Valor do pagamento/);
const campoData = () => screen.getByLabelText(/^Data do pagamento/);

function preencher(valor: string, forma = 'Pix'): void {
  fireEvent.changeText(campoValor(), valor);
  fireEvent.press(screen.getByRole('radio', { name: forma }));
}

async function filtrar(chip: string, contagem: string): Promise<void> {
  fireEvent.press(screen.getByText(chip));
  await screen.findByText(contagem, {}, ESPERA);
}

const suite = API ? describe : describe.skip;

suite('F43 QA telas contra a API real', () => {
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
    envios = [];
    chamadas = [];
    tokenEmUso = token;
    (useAuth as jest.MockedFunction<typeof useAuth>).mockImplementation(
      () =>
        ({ tokenAtual: tokenEmUso, tratarSessaoExpirada }) as unknown as ReturnType<typeof useAuth>,
    );
    global.fetch = ((entrada: RequestInfo | URL, init?: RequestInit) => {
      chamadas.push(`${init?.method ?? 'GET'} ${String(entrada).replace(API, '')}`);
      if (init?.method === 'POST') {
        envios.push({ url: String(entrada), corpo: JSON.parse(String(init.body)) });
      }
      return fetchReal(entrada, init);
    }) as typeof fetch;
  });

  afterEach(() => {
    global.fetch = fetchReal;
    jest.useRealTimers();
  });

  it('should show each of the four statuses as text when the API returns them', async () => {
    renderWithSafeArea(<FinanceiroScreen />);
    await screen.findByText('4 parcelas', {}, ESPERA);
    expect(screen.getAllByText('Atrasada')).toHaveLength(1);
    expect(screen.getAllByText('Pendente')).toHaveLength(2);
    expect(screen.getAllByText('Parcial')).toHaveLength(1);
    expect(screen.getByLabelText(/parcela 2 de 5.*, Atrasada\.$/)).toBeTruthy();

    await filtrar('Atrasadas', '1 parcela');
    await filtrar('Pendentes', '2 parcelas');
    expect(screen.queryByText('Parcial')).toBeNull();
    await filtrar('Parciais', '1 parcela');
    fireEvent.press(screen.getByText('Pagas'));
    expect(await screen.findByText('Paga', {}, ESPERA)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Registrar pagamento/ })).toBeNull();

    for (const status of ['ATRASADO', 'PENDENTE', 'PARCIAL', 'PAGO']) {
      expect(chamadas).toContain(`GET /parcelas?status=${status}&page=0&size=20`);
    }
  });

  it('should offer four payment methods and mark only the chosen one', async () => {
    await abrirPagamento(3);

    for (const forma of ['Dinheiro', 'Pix', 'Cartão', 'Boleto']) {
      fireEvent.press(screen.getByRole('radio', { name: forma }));
      expect(screen.getByRole('radio', { name: forma, checked: true })).toBeTruthy();
      expect(screen.getAllByRole('radio', { checked: true })).toHaveLength(1);
    }
  });

  it.each(['', '0', '-10', 'abc'])(
    'should send nothing and flag every field when the value is "%s"',
    async (valor) => {
      await abrirPagamento(3);
      fireEvent.changeText(campoValor(), valor);
      fireEvent.changeText(campoData(), '');

      await tocar('Registrar pagamento');

      expect(screen.getByText(/maior que R\$ 0,00/)).toBeTruthy();
      expect(screen.getByText('Selecione a forma de pagamento.')).toBeTruthy();
      expect(screen.getByText(/Informe uma data válida/)).toBeTruthy();
      expect(envios).toHaveLength(0);
    },
  );

  it('should show the future date refusal of the API on the date field', async () => {
    await abrirPagamento(3);
    preencher('10');
    fireEvent.changeText(campoData(), '01/01/2099');

    await tocar('Registrar pagamento');

    expect(await screen.findByText(/não pode ser futura/, {}, ESPERA)).toBeTruthy();
    expect((await parcelaDaApi(3)).valorPago).toBe(0);
  });

  it('should keep the typed data and offer retry when the API is down on submit', async () => {
    await abrirPagamento(3);
    preencher('150,00');
    mockBase = 'http://127.0.0.1:1/api/v1';

    await tocar('Registrar pagamento');

    expect(await screen.findByText(/Seus dados foram mantidos/, {}, ESPERA)).toBeTruthy();
    expect(screen.getByDisplayValue('150,00')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
  });

  it('should send one request and end as paid when the button is pressed twice', async () => {
    await abrirPagamento(3);
    preencher('150,00');

    await act(async () => {
      const botao = screen.getByRole('button', { name: 'Registrar pagamento' });
      fireEvent.press(botao);
      fireEvent.press(botao);
    });
    await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalledTimes(1), ESPERA);

    expect(envios).toHaveLength(1);
    expect(envios[0].corpo).toMatchObject({ valor: 150, formaPagamento: 'PIX' });
    expect((await parcelaDaApi(3)).status).toBe('PAGO');
  });

  it('should go from pending to partial and then paid on the list', async () => {
    for (const [valor, chip, status] of [
      ['60,25', 'Parciais', 'Parcial'],
      ['89,75', 'Pagas', 'Paga'],
    ]) {
      await abrirPagamento(5);
      preencher(valor, 'Boleto');
      await tocar('Registrar pagamento');
      await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalled(), ESPERA);
      screen.unmount();
      mockRouter.dismissTo.mockClear();

      renderWithSafeArea(<FinanceiroScreen />);
      fireEvent.press(screen.getByText(chip));
      expect(
        await screen.findByLabelText(new RegExp(`parcela 5 de 5.*, ${status}\\.$`), {}, ESPERA),
      ).toBeTruthy();
      screen.unmount();
    }
  });

  it('should announce loading and then offer retry when a list cannot reach the API', async () => {
    mockBase = 'http://127.0.0.1:1/api/v1';
    renderWithSafeArea(<FinanceiroScreen />);
    expect(screen.getAllByLabelText('Carregando parcelas…').length).toBeGreaterThan(0);
    expect(await screen.findByText('Não foi possível carregar', {}, ESPERA)).toBeTruthy();

    mockBase = API;
    await tocar('Tentar novamente');

    expect(await screen.findByText(/^\d+ parcelas?$/, {}, ESPERA)).toBeTruthy();
  });

  it('should show the empty period without the manual entry shortcut', async () => {
    renderWithSafeArea(<FinanceiroScreen />);
    fireEvent.press(screen.getByRole('tab', { name: 'Lançamentos' }));
    await screen.findByText('Aplicar período', {}, ESPERA);
    fireEvent.changeText(screen.getByLabelText('De'), '01/01/2020');
    fireEvent.changeText(screen.getByLabelText('Até'), '31/01/2020');

    await tocar('Aplicar período');

    expect(await screen.findByText('Nenhum lançamento no período', {}, ESPERA)).toBeTruthy();
    // Critérios 15 a 17: não há lançamento manual.
    expect(screen.queryByText('Novo lançamento')).toBeNull();
  });

  it('should get no manual entry route from the API', async () => {
    const resposta = await fetchReal(`${API}/financeiro`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tipo: 'SAIDA',
        valor: 1,
        descricao: 'Ficticio',
        data: '2026-01-01',
      }),
    });

    expect([404, 405]).toContain(resposta.status);
  });

  // Achado F43-QA-01: a resposta se perde depois de a API gravar.
  it.failing(
    'should record one payment when the response is lost and the user retries',
    async () => {
      await abrirPagamento(4);
      preencher('30,00');
      const registrar = global.fetch;
      global.fetch = (async (entrada: RequestInfo | URL, init?: RequestInit) => {
        await registrar(entrada, init);
        throw new TypeError('Network request failed');
      }) as typeof fetch;
      await tocar('Registrar pagamento');
      await screen.findByText(/Não foi possível registrar/, {}, ESPERA);
      global.fetch = registrar;

      await tocar('Tentar novamente');
      await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalled(), ESPERA);

      expect((await parcelaDaApi(4)).valorPago).toBe(110);
    },
  );

  // Achado F43-QA-02: sem tempo limite, o formulário fica preso em "Registrando…".
  it.failing('should release the form when the API never answers', async () => {
    await abrirPagamento(4);
    preencher('1,00');
    jest.useFakeTimers();
    global.fetch = (() => new Promise<Response>(() => undefined)) as typeof fetch;

    await tocar('Registrar pagamento');
    await act(async () => {
      jest.advanceTimersByTime(120_000);
    });

    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeEnabled();
  });

  it('should end the session without recording when submit gets 401', async () => {
    const antes = (await listarLancamentos({ page: 0 }, token, sinal)).totalItens;
    expect(antes).toBeGreaterThan(0);
    await abrirPagamento(4);
    // O token entra na próxima renderização, provocada pelo preenchimento.
    tokenEmUso = 'token-invalido';
    preencher('5,00');

    await tocar('Registrar pagamento');

    await waitFor(() => expect(tratarSessaoExpirada).toHaveBeenCalled(), ESPERA);
    expect((await listarLancamentos({ page: 0 }, token, sinal)).totalItens).toBe(antes);
  });

  it('should show the empty open list with a link to the paid ones', async () => {
    const abertas = await listarParcelas({ page: 0 }, token, sinal);
    for (const { id, saldo } of abertas.itens) {
      const pagamento = { valor: saldo, formaPagamento: 'PIX', data: '2026-12-26' } as const;
      await registrarPagamento(id, pagamento, token, sinal);
    }

    renderWithSafeArea(<FinanceiroScreen />);

    expect(await screen.findByText('Nenhuma parcela em aberto', {}, ESPERA)).toBeTruthy();
    await tocar('Ver parcelas pagas');
    expect(await screen.findByText('5 parcelas', {}, ESPERA)).toBeTruthy();
  });
});
