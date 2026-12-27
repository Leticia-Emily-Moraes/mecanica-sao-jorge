/**
 * F54 contra a API REAL (F52 + MySQL), volume e bordas: 45 parcelas em aberto,
 * quitação e token recusado. Só roda com `qa-f54-volume.local.json` ou as
 * variáveis `QA_F54_VOLUME_*` (mesmo formato de `f54-real-api.test.tsx`), em
 * banco descartável com menos de 45 parcelas em aberto. A configuração é
 * separada porque o teste confere a quantidade exata: rode-o sozinho, nunca em
 * paralelo com outro que crie parcelas. Mocks só nas bordas. Dados fictícios.
 */
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useFocusEffect } from 'expo-router';

import { useAuth } from '@/hooks/use-auth';
import { usePendingPayments } from '@/hooks/use-pending-payments';

jest.mock('@/hooks/use-auth');
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));

interface ConfigQa {
  readonly api?: string;
  readonly email?: string;
  readonly senha?: string;
}

function lerConfig(): ConfigQa {
  try {
    return jest.requireActual<ConfigQa>('./qa-f54-volume.local.json');
  } catch {
    return {
      api: process.env.QA_F54_VOLUME_API,
      email: process.env.QA_F54_VOLUME_EMAIL,
      senha: process.env.QA_F54_VOLUME_SENHA,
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

function cpfFicticio(base: string): string {
  const digitos = base.padStart(9, '2').split('').map(Number);
  for (let rodada = 0; rodada < 2; rodada += 1) {
    const soma = digitos.reduce((total, d, i) => total + d * (digitos.length + 1 - i), 0);
    digitos.push(((soma * 10) % 11) % 10);
  }
  return digitos.join('');
}

type Json = Record<string, unknown>;

suite('F54 contra a API real: volume e bordas', () => {
  const marca = `${Date.now()}`.slice(-6);
  const tratarSessaoExpirada = jest.fn(async () => undefined);
  let token = '';

  async function chamar(
    caminho: string,
    corpo?: unknown,
    metodo = corpo === undefined ? 'GET' : 'POST',
  ): Promise<Json> {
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
    return (await resposta.json()) as Json;
  }

  function sessao(tokenAtual: string): void {
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual,
      tratarSessaoExpirada,
    } as unknown as ReturnType<typeof useAuth>);
  }

  async function criarParcelas(quantas: number): Promise<void> {
    const cliente = await chamar('/clientes', {
      nome: `Cliente Ficticio ${marca}`,
      cpf: cpfFicticio(marca),
      telefone: '11900000000',
    });
    const veiculo = await chamar(`/clientes/${String(cliente.id)}/veiculos`, {
      placa: `QAV${marca.slice(0, 1)}B${marca.slice(1, 3)}`,
      marca: 'Fiat',
      modelo: 'Uno',
      ano: 2015,
    });
    const servico = await chamar('/servicos', {
      nome: `Servico de volume ${marca}`,
      valorPadraoMaoObra: 500,
      tempoEstimadoHoras: 1,
    });
    for (let restam = quantas; restam > 0; restam -= 5) {
      const ordem = await chamar('/ordens-servico', {
        clienteId: cliente.id,
        veiculoId: veiculo.id,
        descricaoProblema: 'Volume ficticio de teste',
        previsaoEntrega: '2030-01-01',
      });
      const base = `/ordens-servico/${String(ordem.id)}`;
      await chamar(`${base}/itens-servico`, { servicoId: servico.id, quantidade: 1 });
      for (const status of ['EM_ANALISE', 'EM_ANDAMENTO', 'FINALIZADA']) {
        await chamar(`${base}/status`, { status }, 'PATCH');
      }
      await chamar(`${base}/parcelas`, {
        numeroParcelas: Math.min(5, restam),
        periodicidade: 'SEMANAL',
      });
    }
  }

  beforeAll(async () => {
    const login = await chamar('/auth/login', { email: CONFIG.email, senha: CONFIG.senha });
    token = String(login.token);
    const resumo = await chamar('/parcelas/resumo');
    await criarParcelas(45 - Number(resumo.quantidadeEmAberto));
  }, 60000);

  beforeEach(() => {
    jest.mocked(useFocusEffect).mockImplementation(() => undefined);
    sessao(token);
  });

  it('should bring 45 installments without repeating or skipping, then drop a paid one', async () => {
    const esperados = ((await chamar('/parcelas?size=100')).itens as readonly Json[]).map(
      (item) => item.id,
    );
    const { result } = renderHook(() => usePendingPayments());
    await waitFor(() => expect(result.current.primeiraCarga).toBe(false), { timeout: 10000 });
    const itens = () => (result.current.lista.tipo === 'sucesso' ? result.current.lista.itens : []);
    expect(result.current.resumo).toMatchObject({ dados: { quantidadeEmAberto: 45 } });

    for (const total of [40, 45]) {
      act(() => result.current.carregarMais());
      await waitFor(() => expect(itens()).toHaveLength(total), { timeout: 10000 });
    }
    expect(itens().map((item) => item.id)).toEqual(esperados);
    const dias = itens().map((item) => item.vencimento);
    expect(dias).toEqual([...dias].sort());

    const quitada = itens()[0];
    const antes = await chamar('/parcelas/resumo');
    await chamar(`/parcelas/${quitada?.id}/pagamentos`, {
      valor: quitada?.saldo,
      formaPagamento: 'PIX',
    });
    act(() => result.current.atualizar());

    await waitFor(
      () =>
        expect(result.current.resumo).toMatchObject({
          dados: {
            quantidadeEmAberto: 44,
            totalAReceber: Number(
              (Number(antes.totalAReceber) - Number(quitada?.saldo)).toFixed(2),
            ),
          },
        }),
      { timeout: 10000 },
    );
    await waitFor(() => expect(itens()).toHaveLength(20));
    expect(itens().map((item) => item.id)).not.toContain(quitada?.id);
  });

  it('should end the session when the real API rejects the token', async () => {
    sessao('token-recusado');

    const { result } = renderHook(() => usePendingPayments());

    await waitFor(() => expect(tratarSessaoExpirada).toHaveBeenCalled());
    expect(result.current.lista.tipo).toBe('carregando');
  });
});
