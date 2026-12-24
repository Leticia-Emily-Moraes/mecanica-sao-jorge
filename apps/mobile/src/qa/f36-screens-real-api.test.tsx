/**
 * QA da F36: as TELAS contra a API REAL (Spring Boot + MySQL), sem mock de fetch.
 *
 * Só roda com `qa-f36.local.json` (`{"api","email","senha"}`, não versionado) ou
 * `QA_F36_*`, com usuário fictício. Exige banco descartável com `servicos`,
 * `pecas` e `movimentacoes_estoque` VAZIAS; os blocos dependem da ordem.
 *
 * Mocks só nas bordas: `expo-router`, `use-auth` (token do login real) e
 * `config/env` (aponta a URL ou uma porta fechada). Dados fictícios.
 */
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { useAuth } from '@/hooks/use-auth';
import { guardarSecaoDoCatalogo } from '@/navigation/catalog-section';
import { selecionarPeca, selecionarServico } from '@/navigation/selected-catalog-item';
import CatalogoScreen from '@/screens/catalog/catalog-screen';
import PartCreateScreen from '@/screens/part-create/part-create-screen';
import ServiceCreateScreen from '@/screens/service-create/service-create-screen';
import ServiceEditScreen from '@/screens/service-edit/service-edit-screen';
import StockHistoryScreen from '@/screens/stock-history/stock-history-screen';
import StockMovementScreen from '@/screens/stock-movement/stock-movement-screen';
import { criarPeca, listarPecas, type PecaEntrada } from '@/services/parts-service';
import type { PecaResumo } from '@/services/parts-types';
import { criarServico, listarServicos } from '@/services/service-catalog-service';
import type { Servico } from '@/services/service-catalog-types';
import { listarMovimentacoes } from '@/services/stock-movements-service';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mockRouter = {
  push: jest.fn(),
  back: jest.fn(),
  replace: jest.fn(),
  dismissTo: jest.fn(),
};
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useNavigation: () => ({ addListener: () => () => undefined, dispatch: jest.fn() }),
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

/** Pausa de digitação (400 ms) mais a ida à API real. */
const ESPERA_BUSCA = { timeout: 5000 };
const sinal = new AbortController().signal;
const fetchReal = global.fetch;
let token = '';
let chamadas: string[] = [];
let logs: string[] = [];
let anuncios: string[] = [];

const escritas = (): string[] => chamadas.filter((c) => !c.startsWith('GET'));

async function servicoPorNome(nome: string): Promise<Servico> {
  const pagina = await listarServicos({ q: nome, page: 0 }, token, sinal);
  const achado = pagina.itens.find((item) => item.nome === nome);
  if (!achado) throw new Error(`servico ausente: ${nome}`);
  return achado;
}

async function pecaPorCodigo(codigo: string): Promise<PecaResumo> {
  const pagina = await listarPecas({ q: codigo, page: 0 }, token, sinal);
  const achada = pagina.itens.find((item) => item.codigo === codigo);
  if (!achada) throw new Error(`peca ausente: ${codigo}`);
  return achada;
}

async function novaPeca(codigo: string, quantidade: string, minimo = '5'): Promise<PecaResumo> {
  const entrada: PecaEntrada = {
    nome: `Peca ${codigo}`,
    codigo,
    custo: '10,50',
    precoVenda: '25',
    quantidadeInicial: quantidade,
    estoqueMinimo: minimo,
  };
  await criarPeca(entrada, token, sinal);
  return pecaPorCodigo(codigo);
}

function digitar(rotulo: string | RegExp, valor: string): void {
  fireEvent.changeText(screen.getByLabelText(rotulo), valor);
}

async function tocar(nome: string | RegExp): Promise<void> {
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: nome }));
  });
}

function preencherServico(nome: string, valor: string, tempo: string): void {
  digitar(/^Nome do serviço/, nome);
  digitar(/^Valor da mão de obra/, valor);
  digitar(/^Tempo estimado/, tempo);
}

function preencherPeca(codigo: string): void {
  digitar(/^Nome da peça/, `Peca ${codigo}`);
  digitar(/^Código/, codigo);
  digitar(/^Custo/, '10,50');
  digitar(/^Preço de venda/, '25,00');
  digitar(/^Estoque mínimo/, '0');
  digitar(/^Quantidade inicial/, '0');
}

async function movimentar(tipo: string, quantidade: string, motivo: string): Promise<void> {
  fireEvent.press(screen.getByRole('radio', { name: tipo }));
  digitar(/^(Quantidade|Contagem final)/, quantidade);
  digitar(/^Motivo \*/, motivo);
  await tocar('Registrar movimentação');
}

function abrirMovimentacao(peca: PecaResumo): void {
  selecionarPeca(peca);
  mockParams = { pecaId: String(peca.id) };
  renderWithSafeArea(<StockMovementScreen />);
}

function abrirEdicao(servico: Servico): void {
  selecionarServico(servico);
  mockParams = { servicoId: String(servico.id) };
  renderWithSafeArea(<ServiceEditScreen />);
}

const suite = API ? describe : describe.skip;

suite('F36 telas contra a API real', () => {
  beforeAll(async () => {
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
    anuncios = [];
    guardarSecaoDoCatalogo('servicos');
    (useAuth as jest.MockedFunction<typeof useAuth>).mockImplementation(
      () =>
        ({
          tokenAtual: token,
          tratarSessaoExpirada: jest.fn(async () => undefined),
        }) as unknown as ReturnType<typeof useAuth>,
    );
    global.fetch = ((entrada: RequestInfo | URL, init?: RequestInit) => {
      chamadas.push(`${init?.method ?? 'GET'} ${String(entrada)}`);
      return fetchReal(entrada, init);
    }) as typeof fetch;
    jest
      .spyOn(AccessibilityInfo, 'announceForAccessibility')
      .mockImplementation((texto) => void anuncios.push(texto));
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
    expect(saida).not.toContain('motivo-sigiloso-qa');
  });

  describe('banco vazio e fora do ar', () => {
    it('should offer to register a service when there is none', async () => {
      renderWithSafeArea(<CatalogoScreen />);

      fireEvent.press(await screen.findByRole('button', { name: 'Cadastrar serviço' }));

      expect(screen.getByText('Nenhum serviço cadastrado ainda')).toBeTruthy();
      expect(screen.queryByText('Não foi possível carregar')).toBeNull();
      expect(mockRouter.push).toHaveBeenCalledWith('/catalogo/servicos/novo');
    });

    it('should offer to register a part when there is none', async () => {
      guardarSecaoDoCatalogo('pecas');
      renderWithSafeArea(<CatalogoScreen />);

      expect(await screen.findByText('Nenhuma peça cadastrada ainda')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Cadastrar peça' })).toBeTruthy();
    });

    it.each(['servicos', 'pecas'] as const)(
      'should show the connection error and recover on retry when %s cannot be reached',
      async (secao) => {
        guardarSecaoDoCatalogo(secao);
        mockBase = URL_FORA_DO_AR;
        renderWithSafeArea(<CatalogoScreen />);
        expect(await screen.findByText('Não foi possível carregar')).toBeTruthy();

        mockBase = API;
        await tocar('Tentar novamente');

        expect(await screen.findByText(/^Nenhum.*ainda$/)).toBeTruthy();
      },
    );
  });

  describe('servicos', () => {
    it('should create the service through the screen when the data is valid', async () => {
      renderWithSafeArea(<ServiceCreateScreen />);
      preencherServico('Alinhamento QA', '1.234,50', '1,5');

      await tocar('Salvar');

      await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalled());
      expect(mockRouter.dismissTo.mock.calls[0][0].params.aviso).toBe('servicoCadastrado');
      await expect(servicoPorNome('Alinhamento QA')).resolves.toMatchObject({
        valorPadraoMaoObra: 1234.5,
        tempoEstimadoHoras: 1.5,
        ativo: true,
      });
    });

    it('should show the values and the success notice when the list opens', async () => {
      mockParams = { aviso: 'servicoCadastrado', avisoId: '1' };
      renderWithSafeArea(<CatalogoScreen />);

      expect(await screen.findByText('Alinhamento QA')).toBeTruthy();
      expect(screen.getByText(/1\.234,50/)).toBeTruthy();
      expect(screen.getByText('Tempo estimado: 1,5 hora')).toBeTruthy();
      expect(screen.getByText('Ativo')).toBeTruthy();
      expect(screen.getByText('Serviço cadastrado.')).toBeTruthy();
    });

    it('should filter through the API and announce the count when searching', async () => {
      await criarServico(
        { nome: 'Balanceamento QA', valorPadraoMaoObra: '80', tempoEstimadoHoras: '1' },
        token,
        sinal,
      );
      renderWithSafeArea(<CatalogoScreen />);
      await screen.findByText('Balanceamento QA');

      digitar('Buscar serviço', 'linham');

      // A lista passa por "carregando" a cada termo: espera o resultado, não o sumiço.
      await waitFor(() => expect(anuncios).toContain('1 resultado'), ESPERA_BUSCA);
      expect(screen.getByText('Alinhamento QA')).toBeTruthy();
      expect(screen.queryByText('Balanceamento QA')).toBeNull();
      expect(chamadas.some((c) => c.includes('q=linham'))).toBe(true);
    });

    it('should mark every field and send nothing when the form is invalid', async () => {
      renderWithSafeArea(<ServiceCreateScreen />);
      preencherServico('   ', '-1', '0');

      await tocar('Salvar');

      expect(screen.getByText('Informe o nome do serviço')).toBeTruthy();
      expect(screen.getByText('Informe um valor válido (maior que zero)')).toBeTruthy();
      expect(screen.getByText('Informe um tempo em horas maior que zero')).toBeTruthy();
      expect(chamadas).toEqual([]);
    });

    it('should mark the name and keep the data when the name is duplicated', async () => {
      renderWithSafeArea(<ServiceCreateScreen />);
      preencherServico('  alinhamento qa ', '10', '1');

      await tocar('Salvar');

      expect(await screen.findByText('Já existe um serviço com este nome.')).toBeTruthy();
      expect(screen.getByDisplayValue('10')).toBeTruthy();
      expect(screen.queryByText(/Verifique a internet/)).toBeNull();
      expect(mockRouter.dismissTo).not.toHaveBeenCalled();
    });

    it('should keep the data and show the connection error when the save fails', async () => {
      mockBase = URL_FORA_DO_AR;
      renderWithSafeArea(<ServiceCreateScreen />);
      preencherServico('Revisao QA', '10', '1');

      await tocar('Salvar');

      expect(
        await screen.findByText('Não conseguimos salvar. Verifique a internet e tente de novo.'),
      ).toBeTruthy();
      expect(screen.getByDisplayValue('Revisao QA')).toBeTruthy();
    });

    it('should disable the button and send one POST when confirm is pressed twice', async () => {
      renderWithSafeArea(<ServiceCreateScreen />);
      preencherServico('Envio duplo QA', '10', '1');
      const botao = screen.getByRole('button', { name: 'Salvar' });

      await act(async () => {
        fireEvent.press(botao);
        fireEvent.press(botao);
      });

      await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalled());
      expect(escritas()).toHaveLength(1);
    });

    it('should update the service when the edit is saved', async () => {
      abrirEdicao(await servicoPorNome('Alinhamento QA'));
      digitar(/^Valor da mão de obra/, '150,75');

      await tocar('Salvar alterações');

      await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalled());
      await expect(servicoPorNome('Alinhamento QA')).resolves.toMatchObject({
        valorPadraoMaoObra: 150.75,
      });
    });

    it('should inactivate after confirmation and reactivate without it', async () => {
      abrirEdicao(await servicoPorNome('Alinhamento QA'));
      await act(async () => {
        fireEvent.press(screen.getByRole('switch'));
      });
      expect(screen.getByText('Inativar este serviço?')).toBeTruthy();
      // O cabeçalho também tem "Voltar"; o do diálogo é o último.
      await act(async () => {
        fireEvent.press(screen.getAllByRole('button', { name: 'Voltar' }).slice(-1)[0]);
      });
      expect(screen.queryByText('Inativar este serviço?')).toBeNull();
      expect(escritas()).toEqual([]);
      await act(async () => {
        fireEvent.press(screen.getByRole('switch'));
      });
      await tocar('Inativar serviço');
      await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalled());
      const inativo = await servicoPorNome('Alinhamento QA');
      expect(inativo.ativo).toBe(false);
      screen.unmount();

      renderWithSafeArea(<CatalogoScreen />);
      expect(await screen.findByText('Inativo')).toBeTruthy();
      screen.unmount();

      abrirEdicao(inativo);
      await act(async () => {
        fireEvent.press(screen.getByRole('switch'));
      });
      expect(screen.queryByText('Inativar este serviço?')).toBeNull();
      await waitFor(async () => expect((await servicoPorNome('Alinhamento QA')).ativo).toBe(true));
    });

    // Defeito conhecido (CRIVO-F36-01): vira falha quando for corrigido; trocar por `it`.
    it.failing(
      'should still inactivate when saving again after a failed inactivation',
      async () => {
        abrirEdicao(await servicoPorNome('Balanceamento QA'));
        mockBase = URL_FORA_DO_AR;
        await act(async () => {
          fireEvent.press(screen.getByRole('switch'));
        });
        await tocar('Inativar serviço');
        await screen.findByText('Não conseguimos salvar. Verifique a internet e tente de novo.');

        mockBase = API;
        await tocar('Salvar alterações');
        await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalled());

        expect((await servicoPorNome('Balanceamento QA')).ativo).toBe(false);
      },
    );
  });

  describe('pecas', () => {
    it('should create the part through the screen when the data is valid', async () => {
      renderWithSafeArea(<PartCreateScreen />);
      preencherPeca('CO-400');

      await tocar('Salvar');

      await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalled());
      await expect(pecaPorCodigo('CO-400')).resolves.toMatchObject({ quantidadeEstoque: 0 });
      expect(escritas()).toHaveLength(1);
    });

    it('should mark every field and send nothing when the part is invalid', async () => {
      renderWithSafeArea(<PartCreateScreen />);
      digitar(/^Custo/, '-1');
      digitar(/^Preço de venda/, '-1');
      digitar(/^Estoque mínimo/, '-1');
      digitar(/^Quantidade inicial/, '-1');

      await tocar('Salvar');

      expect(screen.getByText('Informe o nome da peça')).toBeTruthy();
      expect(screen.getByText('Informe o código da peça')).toBeTruthy();
      expect(screen.getByText('Informe um custo válido')).toBeTruthy();
      expect(screen.getByText('Informe um preço de venda válido')).toBeTruthy();
      expect(screen.getAllByText('Informe um número inteiro maior ou igual a zero.')).toHaveLength(
        2,
      );
      expect(chamadas).toEqual([]);
    });

    it('should mark the code and keep the data when the code is duplicated', async () => {
      renderWithSafeArea(<PartCreateScreen />);
      preencherPeca(' co-400 ');

      await tocar('Salvar');

      expect(await screen.findByText('Código já cadastrado')).toBeTruthy();
      expect(screen.getByDisplayValue('25,00')).toBeTruthy();
      expect(screen.queryByText(/Verifique a internet/)).toBeNull();
    });

    it('should keep the data when the part save fails', async () => {
      mockBase = URL_FORA_DO_AR;
      renderWithSafeArea(<PartCreateScreen />);
      preencherPeca('OFF-1');

      await tocar('Salvar');

      expect(await screen.findByText(/Não conseguimos salvar/)).toBeTruthy();
      expect(screen.getByDisplayValue('OFF-1')).toBeTruthy();
    });

    it('should flag only the part at or below the minimum when listing', async () => {
      await novaPeca('FO-100', '5');
      await novaPeca('VE-200', '8');
      guardarSecaoDoCatalogo('pecas');
      renderWithSafeArea(<CatalogoScreen />);
      await screen.findByText('Peca VE-200');

      expect(screen.getByLabelText(/^Peca FO-100, Estoque baixo,/)).toBeTruthy();
      expect(screen.getByLabelText(/^Peca VE-200, Código VE-200,/)).toBeTruthy();
      // CO-400 tem saldo 0 e mínimo 0: também está no mínimo.
      expect(screen.getAllByText('Estoque baixo')).toHaveLength(2);
    });

    it.each([
      ['Peca FO', 'Código FO-100'],
      ['ve-200', 'Código VE-200'],
    ])('should filter through the API when searching %s', async (termo, esperado) => {
      guardarSecaoDoCatalogo('pecas');
      renderWithSafeArea(<CatalogoScreen />);
      await screen.findByText('Peca VE-200');

      digitar('Buscar por nome ou código', termo);

      await waitFor(() => expect(screen.getAllByText(/^Código /)).toHaveLength(1), ESPERA_BUSCA);
      expect(screen.getByText(esperado)).toBeTruthy();
      expect(anuncios).toContain('1 resultado');
    });

    it('should switch and keep the section when returning to the catalog', async () => {
      renderWithSafeArea(<CatalogoScreen />);
      await screen.findByText('Alinhamento QA');
      await act(async () => {
        fireEvent.press(screen.getByRole('tab', { name: 'Peças' }));
      });
      expect(anuncios).toContain('Seção Peças');
      screen.unmount();

      renderWithSafeArea(<CatalogoScreen />);

      expect(await screen.findByText('Peca VE-200')).toBeTruthy();
      expect(screen.getByRole('tab', { name: 'Peças' }).props.accessibilityState.selected).toBe(
        true,
      );
    });
  });

  describe('movimentacao e historico', () => {
    it.each([
      ['MV-E', '8', 'Entrada', '5', 13, false],
      ['MV-S', '8', 'Saída', '3', 5, true],
      ['MV-Z', '15', 'Saída', '15', 0, true],
      ['MV-A', '11', 'Ajuste', '7', 7, false],
    ])(
      'should register and update the balance when moving %s',
      async (codigo, antes, tipo, quantidade, depois, baixo) => {
        const peca = await novaPeca(codigo, antes);
        abrirMovimentacao(peca);

        await movimentar(tipo, quantidade, 'teste QA');

        await waitFor(() => expect(mockRouter.replace).toHaveBeenCalled());
        expect(mockRouter.replace.mock.calls[0][0].params.aviso).toBe('movimentacaoRegistrada');
        await expect(pecaPorCodigo(codigo)).resolves.toMatchObject({
          quantidadeEstoque: depois,
          estoqueBaixo: baixo,
        });
      },
    );

    it('should show the history newest first with reason and date', async () => {
      const peca = await novaPeca('HIS-1', '10');
      for (const [tipo, quantidade, motivo] of [
        ['Saída', '3', 'uso ficticio'],
        ['Ajuste', '4', 'contagem ficticia'],
      ]) {
        abrirMovimentacao(peca.quantidadeEstoque === 10 ? await pecaPorCodigo('HIS-1') : peca);
        await movimentar(tipo, quantidade, motivo);
        await waitFor(() => expect(escritas().length).toBeGreaterThan(0));
        await waitFor(() => expect(mockRouter.replace).toHaveBeenCalled());
        mockRouter.replace.mockClear();
        screen.unmount();
      }
      selecionarPeca(await pecaPorCodigo('HIS-1'));
      mockParams = { pecaId: String(peca.id), aviso: 'movimentacaoRegistrada', avisoId: '2' };
      renderWithSafeArea(<StockHistoryScreen />);

      const linhas = await screen.findAllByLabelText(/^Item do histórico/);

      expect(anuncios).toContain('Movimentação registrada.');
      expect(linhas.map((l) => String(l.props.accessibilityLabel).split(', ')[2])).toEqual([
        'contagem ficticia',
        'uso ficticio',
        expect.any(String),
      ]);
      expect(linhas[0].props.accessibilityLabel).toMatch(/Ajuste, −3 un\./);
      expect(linhas[2].props.accessibilityLabel).toMatch(/Entrada, \+10 un\./);
      expect(linhas[0].props.accessibilityLabel).toMatch(/\d{2}\/\d{2}\/\d{4}.*\d{2}:\d{2}/);
      expect(screen.getByText('Movimentação registrada.')).toBeTruthy();
      expect(screen.queryByText(/Usuario Ficticio/)).toBeNull();
    });

    it('should report an empty history when the part has no movement', async () => {
      selecionarPeca(await novaPeca('HIS-0', '0'));
      mockParams = { pecaId: String((await pecaPorCodigo('HIS-0')).id) };
      renderWithSafeArea(<StockHistoryScreen />);

      expect(await screen.findByText('Nenhuma movimentação ainda')).toBeTruthy();
    });

    it('should show the history connection error with retry when the API is down', async () => {
      const peca = await pecaPorCodigo('HIS-1');
      selecionarPeca(peca);
      mockParams = { pecaId: String(peca.id) };
      mockBase = URL_FORA_DO_AR;
      renderWithSafeArea(<StockHistoryScreen />);
      expect(await screen.findByText('Não foi possível carregar')).toBeTruthy();

      mockBase = API;
      await tocar('Tentar novamente');

      expect(await screen.findAllByLabelText(/^Item do histórico/)).toHaveLength(3);
    });

    it('should show the available balance and keep the stock when the output exceeds it', async () => {
      abrirMovimentacao(await novaPeca('PA-300', '3', '1'));

      await movimentar('Saída', '5', 'teste QA');

      expect(await screen.findByText('O estoque atual é 3 un. Informe até 3.')).toBeTruthy();
      expect(screen.queryByText(/Verifique a internet/)).toBeNull();
      expect(screen.getByDisplayValue('5')).toBeTruthy();
      await expect(pecaPorCodigo('PA-300')).resolves.toMatchObject({ quantidadeEstoque: 3 });
    });

    it('should send nothing when the reason has only spaces', async () => {
      abrirMovimentacao(await pecaPorCodigo('PA-300'));
      chamadas = [];

      await movimentar('Entrada', '1', '    ');

      expect(screen.getByText('Informe o motivo da movimentação.')).toBeTruthy();
      expect(chamadas).toEqual([]);
    });

    it('should show a distinct message when the count equals the balance', async () => {
      abrirMovimentacao(await pecaPorCodigo('PA-300'));

      await movimentar('Ajuste', '3', 'contagem');

      expect(
        await screen.findByText('A contagem é igual ao estoque atual. Informe um valor diferente.'),
      ).toBeTruthy();
    });

    it('should keep the data and not log the reason when the movement save fails', async () => {
      abrirMovimentacao(await pecaPorCodigo('PA-300'));
      mockBase = URL_FORA_DO_AR;

      await movimentar('Entrada', '1', 'motivo-sigiloso-qa');

      expect(await screen.findByText(/Não conseguimos registrar/)).toBeTruthy();
      expect(screen.getByDisplayValue('motivo-sigiloso-qa')).toBeTruthy();
    });

    // Risco conhecido (CRIVO-F36-02): a API grava e a resposta se perde; repetir duplica.
    it('should duplicate the movement when the response is lost and the person retries', async () => {
      const peca = await novaPeca('DUP-1', '0');
      abrirMovimentacao(peca);
      const contado = global.fetch;
      global.fetch = (async (entrada: RequestInfo | URL, init?: RequestInit) => {
        await contado(entrada, init);
        throw new TypeError('Network request failed');
      }) as typeof fetch;
      await movimentar('Entrada', '2', 'resposta perdida');
      await screen.findByText(/Não conseguimos registrar/);

      global.fetch = contado;
      await tocar('Registrar movimentação');
      await waitFor(() => expect(mockRouter.replace).toHaveBeenCalled());

      const historico = await listarMovimentacoes(peca.id, 0, token, sinal);
      expect(historico.itens).toHaveLength(2);
      await expect(pecaPorCodigo('DUP-1')).resolves.toMatchObject({ quantidadeEstoque: 4 });
    });
  });
});
