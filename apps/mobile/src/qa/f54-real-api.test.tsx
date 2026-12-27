/**
 * F54 contra a API REAL (Spring Boot + MySQL, com a F52), sem mock de fetch.
 *
 * Só roda com `qa-f54.local.json` (`{"api","email","senha"}`, `api` com
 * `/api/v1`) ou as variáveis `QA_F54_*`, de um usuário fictício, em banco
 * descartável: cria clientes, veículos, ordens, parcelas e um pagamento. Mocks só nas bordas: `expo-router`, `use-auth`
 * (entrega o token do login real) e `config/env`. Dados fictícios.
 */
import { act, render, renderHook, screen, waitFor } from '@testing-library/react-native';
import { useFocusEffect } from 'expo-router';
import { FlatList } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { formatarMoeda } from '@/formatters/currency';
import { useAuth } from '@/hooks/use-auth';
import { usePendingPayments } from '@/hooks/use-pending-payments';
import InicioScreen from '@/screens/home/home-screen';
import type { Parcela } from '@/services/parcelas-types';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@/hooks/use-auth');
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useFocusEffect: jest.fn(),
}));

interface ConfigQa {
  readonly api?: string;
  readonly email?: string;
  readonly senha?: string;
}

/** Vem de `qa-f54.local.json` (não versionado, ao lado deste arquivo) ou de `QA_F54_*`. */
function lerConfig(): ConfigQa {
  try {
    return jest.requireActual<ConfigQa>('./qa-f54.local.json');
  } catch {
    return {
      api: process.env.QA_F54_API,
      email: process.env.QA_F54_EMAIL,
      senha: process.env.QA_F54_SENHA,
    };
  }
}
const CONFIG = lerConfig();
const API = CONFIG.api ?? '';
jest.mock('@/config/env', () => ({ getApiBaseUrl: (): string => mockBase() }));
function mockBase(): string {
  return API;
}

const suite = API ? describe : describe.skip;

/** CPF fictício com dígitos verificadores válidos, só para o cadastro de teste. */
function cpfFicticio(base: string): string {
  const digitos = base.padStart(9, '1').split('').map(Number);
  for (let rodada = 0; rodada < 2; rodada += 1) {
    const soma = digitos.reduce((total, d, i) => total + d * (digitos.length + 1 - i), 0);
    digitos.push(((soma * 10) % 11) % 10);
  }
  return digitos.join('');
}

suite('F54 contra a API real', () => {
  const marca = `${Date.now()}`.slice(-6);
  let token = '';
  let parcelaId = 0;
  let vencimento = '';
  let gerarParcela: () => Promise<void> = async () => undefined;

  async function chamar(
    caminho: string,
    corpo?: unknown,
    metodo = corpo === undefined ? 'GET' : 'POST',
  ): Promise<Record<string, unknown>> {
    const resposta = await fetch(`${API}${caminho}`, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(token === '' ? {} : { Authorization: `Bearer ${token}` }),
      },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
    if (!resposta.ok) {
      throw new Error(`${caminho}: ${resposta.status} ${await resposta.text()}`);
    }
    return (await resposta.json()) as Record<string, unknown>;
  }

  beforeAll(async () => {
    const login = await chamar('/auth/login', {
      email: CONFIG.email,
      senha: CONFIG.senha,
    });
    token = String(login.token);
  });

  beforeEach(() => {
    jest.mocked(useFocusEffect).mockImplementation(() => undefined);
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: token,
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
  });

  async function totais(): Promise<Record<string, unknown>> {
    return chamar('/parcelas/resumo');
  }

  it('should read summary and open installments of the real API', async () => {
    const antes = await totais();
    const cliente = await chamar('/clientes', {
      nome: `Marina Exemplo ${marca}`,
      cpf: cpfFicticio(marca),
      telefone: '11900000000',
    });
    const veiculo = await chamar(`/clientes/${String(cliente.id)}/veiculos`, {
      placa: `QAF${marca.slice(0, 1)}A${marca.slice(1, 3)}`,
      marca: 'Fiat',
      modelo: 'Uno',
      ano: 2015,
    });
    const servico = await chamar('/servicos', {
      nome: `Servico ficticio ${marca}`,
      valorPadraoMaoObra: 100.5,
      tempoEstimadoHoras: 1,
    });
    gerarParcela = async () => {
      const ordem = await chamar('/ordens-servico', {
        clienteId: cliente.id,
        veiculoId: veiculo.id,
        descricaoProblema: 'Revisao ficticia de teste',
        previsaoEntrega: '2030-01-01',
      });
      await chamar(`/ordens-servico/${String(ordem.id)}/itens-servico`, {
        servicoId: servico.id,
        quantidade: 1,
      });
      // A API só gera parcela de OS finalizada.
      for (const status of ['EM_ANALISE', 'EM_ANDAMENTO', 'FINALIZADA']) {
        await chamar(`/ordens-servico/${String(ordem.id)}/status`, { status }, 'PATCH');
      }
      await chamar(`/ordens-servico/${String(ordem.id)}/parcelas`, {
        numeroParcelas: 1,
        periodicidade: 'SEMANAL',
      });
    };
    await gerarParcela();
    // Procura pela própria parcela: o banco descartável pode ter outras.
    const abertas = (await chamar('/parcelas?size=100')).itens as ReadonlyArray<
      Record<string, unknown>
    >;
    const criada = abertas.find((item) => item.clienteNome === `Marina Exemplo ${marca}`);
    parcelaId = Number(criada?.id);
    vencimento = String(criada?.vencimento);

    const { result } = renderHook(() => usePendingPayments());
    await waitFor(() => expect(result.current.primeiraCarga).toBe(false), { timeout: 10000 });

    const { lista, resumo } = result.current;
    const itens = lista.tipo === 'sucesso' ? lista.itens : [];
    expect(itens.find((item) => item.id === parcelaId)).toMatchObject({
      clienteNome: `Marina Exemplo ${marca}`,
      vencimento,
      saldo: 100.5,
      status: 'PENDENTE',
    });
    expect(resumo).toMatchObject({
      tipo: 'sucesso',
      dados: {
        totalAReceber: Number(antes.totalAReceber) + 100.5,
        quantidadeEmAberto: Number(antes.quantidadeEmAberto) + 1,
      },
    });
  });

  it('should show on the Início the balance left after a partial payment', async () => {
    await chamar(`/parcelas/${parcelaId}/pagamentos`, {
      valor: 40,
      formaPagamento: 'PIX',
    });

    render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 360, height: 740 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <InicioScreen />
      </SafeAreaProvider>,
    );
    await act(async () => undefined);

    expect(
      await screen.findByText(`Marina Exemplo ${marca}`, undefined, { timeout: 10000 }),
    ).toBeTruthy();
    // A frase da linha deste cliente: o banco pode ter outras parcelas.
    expect(
      screen.getByLabelText(new RegExp(`^Marina Exemplo ${marca},.*R\\$ 60,50, Parcial\\.$`)),
    ).toBeTruthy();
    const [ano, mes, dia] = vencimento.split('-');
    expect(screen.getAllByText(new RegExp(`vence ${dia}/${mes}/${ano}`)).length).toBeGreaterThan(0);
  });

  it('should update the loaded Início when the tab regains focus after payments', async () => {
    const focos = new Set<Parameters<typeof useFocusEffect>[0]>();
    jest.mocked(useFocusEffect).mockImplementation((efeito) => {
      focos.add(efeito);
    });
    // Duas passagens: a primeira é a montagem, a segunda é a volta à aba.
    const voltarAoInicio = (): void => {
      act(() => focos.forEach((efeito) => void efeito()));
      act(() => focos.forEach((efeito) => void efeito()));
    };
    const linha = (): Parcela | undefined =>
      (screen.UNSAFE_getByType(FlatList<Parcela>).props.data as readonly Parcela[]).find(
        (parcela) => parcela.id === parcelaId,
      );
    const resumoFalado = (total: number): RegExp =>
      new RegExp(
        `^Total a receber, ${formatarMoeda(total).replace('$', '\\$').replace(/\s/g, '\\s')}\\.`,
      );
    // Sobra uma parcela depois da quitação: o cartão de totais continua na tela.
    await gerarParcela();
    const antes = await totais();

    render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 360, height: 740 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <InicioScreen />
      </SafeAreaProvider>,
    );
    await waitFor(() => expect(linha()?.saldo).toBe(60.5), { timeout: 10000 });

    await chamar(`/parcelas/${parcelaId}/pagamentos`, { valor: 10.5, formaPagamento: 'PIX' });
    voltarAoInicio();

    await waitFor(() => expect(linha()).toMatchObject({ saldo: 50, status: 'PARCIAL' }), {
      timeout: 10000,
    });
    expect(
      await screen.findByLabelText(resumoFalado(Number(antes.totalAReceber) - 10.5)),
    ).toBeTruthy();

    await chamar(`/parcelas/${parcelaId}/pagamentos`, { valor: 50, formaPagamento: 'PIX' });
    voltarAoInicio();

    await waitFor(() => expect(linha()).toBeUndefined(), { timeout: 10000 });
    expect(
      await screen.findByLabelText(resumoFalado(Number(antes.totalAReceber) - 60.5)),
    ).toBeTruthy();
    const restantes = Number(antes.quantidadeEmAberto) - 1;
    expect(screen.getByText(restantes === 1 ? '1 parcela' : `${restantes} parcelas`)).toBeTruthy();
  });
});
