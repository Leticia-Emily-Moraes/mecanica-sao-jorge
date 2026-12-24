/**
 * QA da F36 contra a API REAL (Spring Boot + MySQL), sem mock de fetch.
 *
 * Cobre hooks, validadores e serviços; as telas estão em
 * `f36-screens-real-api.test.tsx`. Só roda com
 * `qa-f36.local.json` (`{"api","email","senha"}`) ou as variáveis `QA_F36_*`,
 * com usuário fictício. Exige banco descartável e VAZIO: o primeiro bloco
 * confere as listas vazias e os demais dependem da ordem.
 *
 * Mocks só nas bordas: `expo-router`, `use-auth` (entrega o token do login
 * real) e `config/env` (aponta a URL). Dados fictícios.
 */
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useAuth } from '@/hooks/use-auth';
import { useNewPartForm, usePartList } from '@/hooks/use-parts';
import { useServiceForm, useServiceList } from '@/hooks/use-service-catalog';
import { useMovementForm, useStockHistory } from '@/hooks/use-stock-movements';
import { ErroDeValidacaoError } from '@/services/api-errors';
import { atualizarPeca, criarPeca, listarPecas, type PecaEntrada } from '@/services/parts-service';
import type { Peca, PecaResumo } from '@/services/parts-types';
import { criarServico, listarServicos } from '@/services/service-catalog-service';
import type { Servico } from '@/services/service-catalog-types';
import {
  listarMovimentacoes,
  type MovimentacaoEntrada,
  registrarMovimentacao,
} from '@/services/stock-movements-service';
import { validarMovimentacao, validarPeca, validarServico } from '@/validators/catalog-forms';

jest.mock('@/hooks/use-auth');
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));

interface ConfigQa {
  readonly api?: string;
  readonly email?: string;
  readonly senha?: string;
}

/** Vem de `qa-f36.local.json` (não versionado, ao lado deste arquivo) ou de `QA_F36_*`. */
function lerConfig(): ConfigQa {
  try {
    return jest.requireActual<ConfigQa>('./qa-f36.local.json');
  } catch {
    return {
      api: process.env.QA_F36_API,
      email: process.env.QA_F36_EMAIL,
      senha: process.env.QA_F36_SENHA,
    };
  }
}
const CONFIG = lerConfig();
const API = CONFIG.api ?? '';
const URL_FORA_DO_AR = 'http://127.0.0.1:1/api/v1';
let mockBase = API;
jest.mock('@/config/env', () => ({ getApiBaseUrl: (): string => mockBase }));

const tratarSessaoExpirada = jest.fn(async () => undefined);
const sinal = new AbortController().signal;
let tokenReal = '';
let tokenAtual = '';

const fetchReal = global.fetch;
let chamadas: string[] = [];
const logs: string[] = [];

const PECA_BASE: PecaEntrada = {
  nome: 'Filtro de oleo QA',
  codigo: 'FO-100',
  custo: '10,50',
  precoVenda: '25,00',
  quantidadeInicial: '8',
  estoqueMinimo: '5',
};

async function novaPeca(sobrescreve: Partial<PecaEntrada>): Promise<Peca> {
  return criarPeca({ ...PECA_BASE, ...sobrescreve }, tokenReal, sinal);
}

async function lerPeca(codigo: string): Promise<PecaResumo> {
  const pagina = await listarPecas({ q: codigo, page: 0 }, tokenReal, sinal);
  const achada = pagina.itens.find((item) => item.codigo === codigo);
  if (!achada) {
    throw new Error(`peca fixture ausente: ${codigo}`);
  }
  return achada;
}

async function chavesDaApi(pedido: Promise<unknown>): Promise<Record<string, string | null>> {
  try {
    await pedido;
  } catch (erro) {
    if (erro instanceof ErroDeValidacaoError) {
      return Object.fromEntries(erro.campos.map(({ campo, chave }) => [campo, chave]));
    }
    throw erro;
  }
  throw new Error('a API aceitou a entrada invalida');
}

const suite = API ? describe : describe.skip;

suite('F36 contra a API real', () => {
  beforeAll(async () => {
    const resposta = await fetchReal(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: CONFIG.email, senha: CONFIG.senha }),
    });
    tokenReal = ((await resposta.json()) as { token: string }).token;
    expect(tokenReal).toBeTruthy();
  });

  beforeEach(() => {
    mockBase = API;
    tokenAtual = tokenReal;
    chamadas = [];
    logs.length = 0;
    tratarSessaoExpirada.mockClear();
    global.fetch = ((entrada: RequestInfo | URL, init?: RequestInit) => {
      chamadas.push(`${init?.method ?? 'GET'} ${String(entrada)}`);
      return fetchReal(entrada, init);
    }) as typeof fetch;
    for (const metodo of ['log', 'info', 'warn', 'error', 'debug'] as const) {
      jest.spyOn(console, metodo).mockImplementation((...args: unknown[]) => {
        logs.push(args.map(String).join(' '));
      });
    }
    (useAuth as jest.MockedFunction<typeof useAuth>).mockImplementation(
      () => ({ tokenAtual, tratarSessaoExpirada }) as unknown as ReturnType<typeof useAuth>,
    );
  });

  afterEach(() => {
    global.fetch = fetchReal;
    const saida = logs.join('\n');
    jest.restoreAllMocks();
    expect(saida).not.toContain(tokenReal);
    expect(saida).not.toContain('Usuario Ficticio QA');
  });

  describe('banco vazio', () => {
    it('should report loading then empty when there is no service', async () => {
      const { result } = renderHook(() => useServiceList());

      expect(result.current.estado.tipo).toBe('carregando');
      await waitFor(() => expect(result.current.estado.tipo).toBe('vazio'));
    });

    it('should report loading then empty when there is no part', async () => {
      const { result } = renderHook(() => usePartList());

      expect(result.current.estado.tipo).toBe('carregando');
      await waitFor(() => expect(result.current.estado.tipo).toBe('vazio'));
    });
  });

  describe('backend fora do ar', () => {
    it('should report connection error then recover when the service list is retried', async () => {
      mockBase = URL_FORA_DO_AR;
      const { result } = renderHook(() => useServiceList());
      await waitFor(() => expect(result.current.estado.tipo).toBe('erroConexao'));

      mockBase = API;
      act(() => result.current.tentarNovamente());

      await waitFor(() => expect(result.current.estado.tipo).not.toBe('erroConexao'));
      await waitFor(() => expect(result.current.estado.tipo).not.toBe('carregando'));
    });

    it('should report connection error when the part list is opened', async () => {
      mockBase = URL_FORA_DO_AR;
      const { result } = renderHook(() => usePartList());

      await waitFor(() => expect(result.current.estado.tipo).toBe('erroConexao'));
    });

    it('should keep the typed service when saving fails', async () => {
      mockBase = URL_FORA_DO_AR;
      const { result } = renderHook(() => useServiceForm(null));
      act(() => result.current.alterar('nome', 'Balanceamento QA'));
      act(() => result.current.alterar('valorPadraoMaoObra', '80,00'));
      act(() => result.current.alterar('tempoEstimadoHoras', '1'));

      await act(() => result.current.enviar());

      expect(result.current.estadoEnvio).toBe('erroConexao');
      expect(result.current.valores.nome).toBe('Balanceamento QA');
      expect(result.current.errosDeCampo).toEqual({});
    });

    it('should keep the typed part when saving fails', async () => {
      mockBase = URL_FORA_DO_AR;
      const { result } = renderHook(() => useNewPartForm());
      for (const [campo, valor] of Object.entries(PECA_BASE)) {
        act(() => result.current.alterar(campo as keyof PecaEntrada, valor));
      }

      await act(() => result.current.enviar());

      expect(result.current.estadoEnvio).toBe('erroConexao');
      expect(result.current.valores).toEqual(PECA_BASE);
    });
  });

  describe('servicos', () => {
    let criado: Servico;

    it('should create the service and list its values when the data is valid', async () => {
      const form = renderHook(() => useServiceForm(null));
      act(() => form.result.current.alterar('nome', 'Alinhamento QA'));
      act(() => form.result.current.alterar('valorPadraoMaoObra', '1.234,50'));
      act(() => form.result.current.alterar('tempoEstimadoHoras', '1,5'));

      await act(() => form.result.current.enviar());

      expect(form.result.current.estadoEnvio).toBe('salvo');
      criado = form.result.current.salvo as Servico;
      const pagina = await listarServicos({ q: '', page: 0 }, tokenReal, sinal);
      expect(pagina.itens).toContainEqual({
        id: criado.id,
        nome: 'Alinhamento QA',
        valorPadraoMaoObra: 1234.5,
        tempoEstimadoHoras: 1.5,
        ativo: true,
      });
    });

    it('should filter through the API when searching by part of the name', async () => {
      const { result } = renderHook(() => useServiceList());
      await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));

      act(() => result.current.alterarTermo('linham'));
      await waitFor(() => expect(chamadas.some((c) => c.includes('q=linham'))).toBe(true));
      await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));
      act(() => result.current.alterarTermo('nao-existe-qa'));

      await waitFor(() => expect(result.current.estado.tipo).toBe('semResultado'));
    });

    it('should update the service when the edit is saved', async () => {
      const form = renderHook(() => useServiceForm(criado));
      act(() => form.result.current.alterar('valorPadraoMaoObra', '150,75'));

      await act(() => form.result.current.enviar());

      expect(form.result.current.salvo?.valorPadraoMaoObra).toBe(150.75);
      criado = form.result.current.salvo as Servico;
    });

    it('should inactivate and reactivate when ativo is toggled', async () => {
      const inativar = renderHook(() => useServiceForm(criado));
      await act(() => inativar.result.current.enviar({ ativo: false }));
      const inativo = inativar.result.current.salvo as Servico;
      const lista = await listarServicos({ q: 'Alinhamento QA', page: 0 }, tokenReal, sinal);

      const reativar = renderHook(() => useServiceForm(inativo));
      await act(() => reativar.result.current.enviar({ ativo: true }));

      expect(lista.itens.map((s) => s.ativo)).toEqual([false]);
      expect(reativar.result.current.salvo?.ativo).toBe(true);
    });

    it('should show each field error and send nothing when the input is invalid', async () => {
      const { result } = renderHook(() => useServiceForm(null));
      act(() => result.current.alterar('valorPadraoMaoObra', '-1'));
      act(() => result.current.alterar('tempoEstimadoHoras', '0'));

      await act(() => result.current.enviar());

      expect(Object.keys(result.current.errosDeCampo)).toEqual([
        'nome',
        'valorPadraoMaoObra',
        'tempoEstimadoHoras',
      ]);
      expect(chamadas).toEqual([]);
    });

    it('should use the same keys as the API when a service field is invalid', async () => {
      const invalido = { nome: '  ', valorPadraoMaoObra: '0', tempoEstimadoHoras: '0' };

      const daApi = await chavesDaApi(criarServico(invalido, tokenReal, sinal));

      expect(daApi).toEqual(validarServico(invalido));
    });

    it('should mark the name and keep the data when the name is duplicated', async () => {
      const { result } = renderHook(() => useServiceForm(null));
      act(() => result.current.alterar('nome', '  alinhamento qa '));
      act(() => result.current.alterar('valorPadraoMaoObra', '10'));
      act(() => result.current.alterar('tempoEstimadoHoras', '1'));

      await act(() => result.current.enviar());

      expect(result.current.estadoEnvio).toBe('erroValidacao');
      expect(result.current.errosDeCampo).toEqual({ nome: 'servico.form.nome.duplicado' });
      expect(result.current.valores.valorPadraoMaoObra).toBe('10');
    });

    it('should send one request when the service is submitted twice', async () => {
      const { result } = renderHook(() => useServiceForm(null));
      act(() => result.current.alterar('nome', 'Envio duplo QA'));
      act(() => result.current.alterar('valorPadraoMaoObra', '10'));
      act(() => result.current.alterar('tempoEstimadoHoras', '1'));

      await act(async () => {
        await Promise.all([result.current.enviar(), result.current.enviar()]);
      });

      expect(chamadas.filter((c) => c.startsWith('POST'))).toHaveLength(1);
    });

    it('should load the next page without repeating items when there are more than 20', async () => {
      for (let i = 0; i < 21; i += 1) {
        await criarServico(
          {
            nome: `Pagina QA ${String(i).padStart(2, '0')}`,
            valorPadraoMaoObra: '10',
            tempoEstimadoHoras: '1',
          },
          tokenReal,
          sinal,
        );
      }
      const { result } = renderHook(() => useServiceList());
      await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));

      act(() => result.current.carregarMais());

      await waitFor(() => {
        const { estado } = result.current;
        expect(estado.tipo === 'sucesso' && estado.temMais).toBe(false);
      });
      const { estado } = result.current;
      const ids = estado.tipo === 'sucesso' ? estado.itens.map((s) => s.id) : [];
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBe(estado.tipo === 'sucesso' ? estado.total : -1);
    });
  });

  describe('pecas e estoque', () => {
    async function movimentar(
      peca: Pick<PecaResumo, 'id' | 'codigo'>,
      entrada: MovimentacaoEntrada,
    ) {
      const form = renderHook(() => useMovementForm(peca));
      act(() => form.result.current.alterar('tipo', entrada.tipo));
      act(() => form.result.current.alterar('quantidade', entrada.quantidade));
      act(() => form.result.current.alterar('motivo', entrada.motivo));
      await act(() => form.result.current.enviar());
      return form.result.current;
    }

    it('should create the part and list it when the data is valid', async () => {
      const { result } = renderHook(() => useNewPartForm());
      for (const [campo, valor] of Object.entries(PECA_BASE)) {
        act(() => result.current.alterar(campo as keyof PecaEntrada, valor));
      }

      await act(() => result.current.enviar());

      expect(result.current.estadoEnvio).toBe('salvo');
      await expect(lerPeca('FO-100')).resolves.toMatchObject({
        quantidadeEstoque: 8,
        estoqueBaixo: false,
      });
    });

    it('should turn the low stock flag on only when the quantity reaches the minimum', async () => {
      const peca = await novaPeca({ codigo: 'AL-1' });

      await movimentar(peca, { tipo: 'SAIDA', quantidade: '2', motivo: 'uso ficticio' });
      const acima = await lerPeca('AL-1');
      await movimentar(peca, { tipo: 'SAIDA', quantidade: '1', motivo: 'uso ficticio' });
      const noMinimo = await lerPeca('AL-1');
      await movimentar(peca, { tipo: 'SAIDA', quantidade: '1', motivo: 'uso ficticio' });
      const abaixo = await lerPeca('AL-1');

      expect([acima, noMinimo, abaixo].map((p) => [p.quantidadeEstoque, p.estoqueBaixo])).toEqual([
        [6, false],
        [5, true],
        [4, true],
      ]);
    });

    it('should filter through the API when searching by name or code', async () => {
      await novaPeca({ codigo: 'BUSCA-77', nome: 'Vela ficticia QA' });

      const porNome = await listarPecas({ q: 'vela fic', page: 0 }, tokenReal, sinal);
      const porCodigo = await listarPecas({ q: 'busca-77', page: 0 }, tokenReal, sinal);

      expect(porNome.itens.map((p) => p.codigo)).toEqual(['BUSCA-77']);
      expect(porCodigo.itens.map((p) => p.codigo)).toEqual(['BUSCA-77']);
    });

    it('should show each field error and send nothing when the part is invalid', async () => {
      const { result } = renderHook(() => useNewPartForm());
      act(() => result.current.alterar('custo', '-1'));
      act(() => result.current.alterar('quantidadeInicial', '-1'));

      await act(() => result.current.enviar());

      expect(Object.keys(result.current.errosDeCampo).sort()).toEqual(
        Object.keys(PECA_BASE).sort(),
      );
      expect(chamadas).toEqual([]);
    });

    it('should use the same keys as the API when a part field is invalid', async () => {
      const invalida: PecaEntrada = {
        nome: ' ',
        codigo: ' ',
        custo: '0',
        precoVenda: '0',
        quantidadeInicial: '',
        estoqueMinimo: '',
      };

      const daApi = await chavesDaApi(criarPeca(invalida, tokenReal, sinal));

      expect(daApi).toEqual(validarPeca(invalida));
    });

    it('should mark the code and keep the data when the code is duplicated', async () => {
      const { result } = renderHook(() => useNewPartForm());
      for (const [campo, valor] of Object.entries({ ...PECA_BASE, codigo: ' fo-100 ' })) {
        act(() => result.current.alterar(campo as keyof PecaEntrada, valor));
      }

      await act(() => result.current.enviar());

      expect(result.current.errosDeCampo).toEqual({ codigo: 'peca.form.codigo.duplicado' });
      expect(result.current.valores.precoVenda).toBe('25,00');
    });

    it('should keep code and quantity when the part is edited by the service', async () => {
      const peca = await novaPeca({ codigo: 'ED-1' });

      const editada = await atualizarPeca(
        peca.id,
        { nome: 'Peca editada QA', custo: '11', precoVenda: '30', estoqueMinimo: '8' },
        tokenReal,
        sinal,
      );

      expect(editada).toMatchObject({
        codigo: 'ED-1',
        quantidadeEstoque: 8,
        nome: 'Peca editada QA',
        estoqueBaixo: true,
      });
    });

    it('should list movements newest first without the user when three are registered', async () => {
      const peca = await novaPeca({ codigo: 'MOV-1', quantidadeInicial: '0' });

      await movimentar(peca, { tipo: 'ENTRADA', quantidade: '10', motivo: 'compra ficticia' });
      await movimentar(peca, { tipo: 'SAIDA', quantidade: '3', motivo: 'uso ficticio' });
      await movimentar(peca, { tipo: 'AJUSTE', quantidade: '4', motivo: 'contagem ficticia' });

      const { result } = renderHook(() => useStockHistory(peca.id));
      await waitFor(() => expect(result.current.estado.tipo).toBe('sucesso'));
      const { estado } = result.current;
      const itens = estado.tipo === 'sucesso' ? estado.itens : [];
      expect(itens.map((m) => [m.tipo, m.quantidade, m.motivo])).toEqual([
        ['AJUSTE', -3, 'contagem ficticia'],
        ['SAIDA', -3, 'uso ficticio'],
        ['ENTRADA', 10, 'compra ficticia'],
      ]);
      expect(itens.some((m) => 'usuario' in m)).toBe(false);
      await expect(lerPeca('MOV-1')).resolves.toMatchObject({ quantidadeEstoque: 4 });
    });

    it('should report empty when the part has no movement', async () => {
      const peca = await novaPeca({ codigo: 'SEM-MOV', quantidadeInicial: '0' });

      const { result } = renderHook(() => useStockHistory(peca.id));

      await waitFor(() => expect(result.current.estado.tipo).toBe('vazio'));
    });

    it('should report not found when the part does not exist', async () => {
      const { result } = renderHook(() => useStockHistory(999999));

      await waitFor(() =>
        expect(result.current.estado).toEqual({ tipo: 'erroConexao', naoEncontrado: true }),
      );
    });

    it('should read the available balance and keep the stock when the output exceeds it', async () => {
      const peca = await novaPeca({ codigo: 'INS-3', quantidadeInicial: '3' });

      const form = await movimentar(peca, { tipo: 'SAIDA', quantidade: '5', motivo: 'teste' });

      expect(form.errosDeCampo).toEqual({
        quantidade: 'movimentacao.form.quantidade.insuficiente',
      });
      expect(form.saldoDisponivel).toBe(3);
      expect(form.estadoEnvio).toBe('erroValidacao');
      expect(form.valores.quantidade).toBe('5');
      await expect(lerPeca('INS-3')).resolves.toMatchObject({ quantidadeEstoque: 3 });
    });

    it('should send nothing when the reason is empty or only spaces', async () => {
      const peca = await novaPeca({ codigo: 'MOT-1' });
      chamadas = [];

      for (const motivo of ['', '    ']) {
        const form = await movimentar(peca, { tipo: 'ENTRADA', quantidade: '1', motivo });
        expect(form.errosDeCampo).toEqual({ motivo: 'movimentacao.form.motivo.obrigatorio' });
      }

      expect(chamadas).toEqual([]);
    });

    // A API valida o motivo antes da regra de quantidade: um erro de cada vez.
    it.each([
      ['MOT-Q', '0', 'contagem ficticia'],
      ['MOT-T', '1', 'x'.repeat(256)],
      ['MOT-B', '1', '   '],
    ])(
      'should use the same key as the API when movement %s is invalid',
      async (codigo, quantidade, motivo) => {
        const peca = await novaPeca({ codigo });
        const invalida: MovimentacaoEntrada = { tipo: 'ENTRADA', quantidade, motivo };

        const daApi = await chavesDaApi(registrarMovimentacao(peca.id, invalida, tokenReal, sinal));

        expect(daApi).toEqual(validarMovimentacao(invalida));
      },
    );

    it('should accept the reason when it has exactly 255 characters', async () => {
      const peca = await novaPeca({ codigo: 'MOT-255' });

      const form = await movimentar(peca, {
        tipo: 'ENTRADA',
        quantidade: '1',
        motivo: 'x'.repeat(255),
      });

      expect(form.estadoEnvio).toBe('salvo');
    });

    it('should return the equal adjustment key when the count matches the balance', async () => {
      const peca = await novaPeca({ codigo: 'AJ-IGUAL' });

      const form = await movimentar(peca, { tipo: 'AJUSTE', quantidade: '8', motivo: 'contagem' });

      expect(form.errosDeCampo).toEqual({ quantidade: 'movimentacao.form.quantidade.ajusteIgual' });
    });

    it('should record one movement when confirm is pressed twice', async () => {
      const peca = await novaPeca({ codigo: 'DUPLO-1' });
      const form = renderHook(() => useMovementForm(peca));
      // A tela abre sem tipo escolhido (frame M1 da F27).
      act(() => form.result.current.alterar('tipo', 'ENTRADA'));
      act(() => form.result.current.alterar('quantidade', '1'));
      act(() => form.result.current.alterar('motivo', 'toque duplo'));

      await act(async () => {
        await Promise.all([form.result.current.enviar(), form.result.current.enviar()]);
      });

      const historico = await listarMovimentacoes(peca.id, 0, tokenReal, sinal);
      expect(historico.itens.filter((m) => m.motivo === 'toque duplo')).toHaveLength(1);
    });
  });

  describe('sessao', () => {
    it('should end the session when the token is invalid', async () => {
      tokenAtual = 'token.invalido.qa';

      renderHook(() => useServiceList());

      await waitFor(() => expect(tratarSessaoExpirada).toHaveBeenCalled());
    });
  });
});
