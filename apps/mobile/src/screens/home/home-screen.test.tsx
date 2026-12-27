import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useFocusEffect } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { AccessibilityInfo, findNodeHandle, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAuth } from '@/hooks/use-auth';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { parcelaDaApi, respostaDeParcelas } from '@/test-utils/fake-parcelas';
import { color } from '@/theme/tokens';

import InicioScreen from './home-screen';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@/hooks/use-auth');
// No renderer de teste não há tag nativa; o mock guarda qual elemento recebeu o foco.
jest.mock('react-native/Libraries/ReactNative/RendererProxy', () => ({
  ...jest.requireActual('react-native/Libraries/ReactNative/RendererProxy'),
  findNodeHandle: jest.fn((ref: unknown) => (ref ? 42 : null)),
}));

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useFocusEffect: jest.fn(),
}));

const METRICAS_DE_TESTE = {
  frame: { x: 0, y: 0, width: 360, height: 740 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

const CLIENTE = { id: 7, nome: 'Carlos Ficticio', telefone: null, email: null };
const ONIX = { id: 30, placa: 'RBA2C45', marca: 'Chevrolet', modelo: 'Onix' };
const CIVIC = { id: 10, placa: 'ABC1D23', marca: 'Honda', modelo: 'Civic' };

const OCUPAR_02 = 'Vaga 02, livre. Ocupar.';
const LIBERAR_01 = /^Vaga 01, ocupada há 2 horas, Civic, placa ABC1D23\. Liberar\.$/;
const ONIX_DISPONIVEL = 'Chevrolet Onix, placa RBA2C45, disponível';
const ERRO_DA_SECAO =
  'Não foi possível carregar as vagas. Verifique a internet da oficina e tente de novo.';

type Resposta = () => Response | Promise<Response>;

interface VagaDaApi {
  readonly id: number;
  readonly numero: number;
  readonly veiculo: { readonly id: number; readonly modelo: string; readonly placa: string } | null;
  readonly ocupadaDesde: string | null;
}

function livre(numero: number): VagaDaApi {
  return { id: numero, numero, veiculo: null, ocupadaDesde: null };
}

function ocupada(numero: number, veiculo: typeof ONIX, haMinutos: number): VagaDaApi {
  const { id, modelo, placa } = veiculo;
  return {
    id: numero,
    numero,
    veiculo: { id, modelo, placa },
    ocupadaDesde: new Date(Date.now() - haMinutos * 60_000).toISOString(),
  };
}

function pagina(itens: ReadonlyArray<unknown>): Response {
  return fakeResponse(200, {
    itens,
    pagina: 0,
    tamanho: 20,
    totalItens: itens.length,
    totalPaginas: itens.length === 0 ? 0 : 1,
  });
}

function semRede(): Promise<Response> {
  return Promise.reject(new TypeError('Network request failed'));
}

function recusa409(codigo: string): Resposta {
  return () => fakeResponse(409, { codigo, mensagem: 'conflito', erros: [], status: 409 });
}

/** API em memória: as vagas mudam de verdade, e cada rota pode ser sobrescrita. */
interface Servidor {
  vagas: ReadonlyArray<VagaDaApi>;
  lerVagas?: Resposta;
  ocupar?: Resposta;
  liberar?: Resposta;
  clientes: Resposta;
  veiculos: Resposta;
}

let servidor: Servidor;
let fetchMock: jest.Mock;
let anunciar: jest.SpyInstance;
let focos: Set<Parameters<typeof useFocusEffect>[0]>;

/** A primeira chamada de cada efeito é o foco inicial; a segunda é a volta à tela. */
function voltarAoInicio(): void {
  act(() => focos.forEach((efeito) => void efeito()));
  act(() => focos.forEach((efeito) => void efeito()));
}

function responder(url: string, init?: RequestInit): Response | Promise<Response> {
  const metodo = init?.method ?? 'GET';
  const ocupacao = /\/vagas\/(\d+)\/ocupacao$/.exec(url);
  if (ocupacao !== null) {
    const id = Number(ocupacao[1]);
    const substituta = metodo === 'PUT' ? servidor.ocupar : servidor.liberar;
    if (substituta !== undefined) {
      return substituta();
    }
    const nova = metodo === 'PUT' ? ocupada(id, ONIX, 0) : livre(id);
    servidor.vagas = servidor.vagas.map((vaga) => (vaga.id === id ? nova : vaga));
    return metodo === 'PUT' ? fakeResponse(200, nova) : fakeResponse(204);
  }
  if (url.endsWith('/vagas')) {
    return servidor.lerVagas?.() ?? fakeResponse(200, servidor.vagas);
  }
  if (url.includes('/parcelas')) {
    return respostaDeParcelas(url, [parcelaDaApi(1)]);
  }
  if (url.includes('/veiculos')) {
    return servidor.veiculos();
  }
  return servidor.clientes();
}

function chamadas(metodo: string, trecho: string): ReadonlyArray<[string, RequestInit]> {
  return (fetchMock.mock.calls as Array<[string, RequestInit]>).filter(
    ([url, init]) => (init.method ?? 'GET') === metodo && url.includes(trecho),
  );
}

function renderInicio(): void {
  render(
    <SafeAreaProvider initialMetrics={METRICAS_DE_TESTE}>
      <InicioScreen />
    </SafeAreaProvider>,
  );
}

async function abrirInicio(): Promise<void> {
  renderInicio();
  await screen.findByText(/ocupadas$/);
}

function tocar(nome: string | RegExp): void {
  fireEvent.press(screen.getByRole('button', { name: nome }));
}

/** Com o diálogo aberto, o "Cancelar" dele vem depois do rodapé do fluxo. */
function cancelar(): void {
  const botoes = screen.getAllByRole('button', { name: 'Cancelar' });
  fireEvent.press(botoes[botoes.length - 1]!);
}

async function escolherCliente(): Promise<void> {
  tocar(OCUPAR_02);
  fireEvent.press(await screen.findByText(CLIENTE.nome));
}

async function chegarNaConfirmacao(): Promise<void> {
  await escolherCliente();
  fireEvent.press(await screen.findByRole('button', { name: ONIX_DISPONIVEL }));
  await screen.findByText('Ocupar a Vaga 02?');
}

describe('InicioScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    focos = new Set();
    jest.mocked(useFocusEffect).mockImplementation((efeito) => {
      focos.add(efeito);
    });
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
    anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    anunciar.mockClear();
    servidor = {
      vagas: [ocupada(1, CIVIC, 125), livre(2), ocupada(3, { ...CIVIC, id: 11 }, 3000)],
      clientes: () => pagina([CLIENTE]),
      veiculos: () => fakeResponse(200, [ONIX]),
    };
    fetchMock = mockFetch();
    fetchMock.mockImplementation(responder);
  });

  describe('seção Garagem', () => {
    it('should load only inside the section, keeping the header usable', () => {
      servidor.lerVagas = () => new Promise<Response>(() => undefined);

      renderInicio();

      expect(screen.getByRole('header', { name: 'Início' })).toBeTruthy();
      expect(screen.getByText('Carregando vagas…')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Perfil' })).toBeTruthy();
    });

    it('should show the slots of the API with status and time', async () => {
      await abrirInicio();

      expect(screen.getByText('2 de 3 ocupadas')).toBeTruthy();
      expect(screen.getByRole('button', { name: LIBERAR_01 })).toBeTruthy();
      expect(screen.getByRole('button', { name: OCUPAR_02 })).toBeTruthy();
      expect(screen.getByRole('button', { name: /^Vaga 03, ocupada há 2 dias/ })).toBeTruthy();
    });

    it('should announce the error and recover on retry', async () => {
      servidor.lerVagas = semRede;
      renderInicio();
      const tentar = await screen.findByRole('button', {
        name: 'Tentar novamente, carregar as vagas',
      });
      expect(anunciar).toHaveBeenCalledWith(ERRO_DA_SECAO);
      expect(screen.getByRole('header', { name: 'Início' })).toBeTruthy();

      servidor.lerVagas = undefined;
      fireEvent.press(tentar);

      expect(await screen.findByText('2 de 3 ocupadas')).toBeTruthy();
    });

    it('should reload the slots when the screen gets focus again', async () => {
      await abrirInicio();
      servidor.vagas = [livre(1), livre(2), livre(3)];

      voltarAoInicio();

      expect(await screen.findByText('0 de 3 ocupadas')).toBeTruthy();
    });

    it('should recompute the time in the slot when the screen gets focus again', async () => {
      // Só o relógio é falso: promessas e temporizadores seguem reais.
      jest.useFakeTimers({
        now: new Date('2026-12-25T12:00:00Z'),
        doNotFake: ['nextTick', 'queueMicrotask', 'setImmediate', 'setInterval', 'setTimeout'],
      });
      try {
        servidor.vagas = [ocupada(1, CIVIC, 59), livre(2), livre(3)];
        await abrirInicio();
        expect(screen.getByText('Vaga 01 · há 59 min')).toBeTruthy();

        jest.setSystemTime(new Date('2026-12-25T12:01:00Z'));
        voltarAoInicio();

        expect(await screen.findByText('Vaga 01 · há 1 h')).toBeTruthy();
      } finally {
        jest.useRealTimers();
      }
    });

    it('should open the Perfil from the user button in the header', async () => {
      await abrirInicio();

      tocar('Perfil');

      expect(mockPush).toHaveBeenCalledWith('/perfil');
    });
  });

  describe('ocupar vaga', () => {
    it('should occupy the slot, update the counter and announce the success', async () => {
      await abrirInicio();
      await chegarNaConfirmacao();

      tocar('Ocupar vaga');

      expect(await screen.findByText('3 de 3 ocupadas')).toBeTruthy();
      expect(screen.getByText('Vaga 02 ocupada pelo Onix · RBA2C45.')).toBeTruthy();
      expect(
        screen.getByRole('button', { name: /^Vaga 02, ocupada há menos de 1 minuto/ }),
      ).toBeTruthy();
      expect(screen.queryByRole('button', { name: /Ocupar\.$/ })).toBeNull();
      expect(anunciar).toHaveBeenCalledWith(
        'Vaga 02 ocupada pelo Onix, placa RBA2C45. 3 de 3 vagas ocupadas.',
      );
      expect(chamadas('PUT', '/vagas/2/ocupacao')[0]?.[1].body).toBe('{"veiculoId":30}');
    });

    it('should send a single request when confirm is tapped twice', async () => {
      await abrirInicio();
      await chegarNaConfirmacao();
      servidor.ocupar = () => new Promise<Response>(() => undefined);
      const confirmar = screen.getByRole('button', { name: 'Ocupar vaga' });

      fireEvent.press(confirmar);
      fireEvent.press(confirmar);

      expect(chamadas('PUT', '/ocupacao')).toHaveLength(1);
      expect(anunciar).toHaveBeenCalledWith('Ocupando');
    });

    it('should explain the conflict and reload when the slot was taken (409)', async () => {
      await abrirInicio();
      await chegarNaConfirmacao();
      servidor.ocupar = recusa409('VAGA_OCUPADA');
      servidor.vagas = [servidor.vagas[0]!, ocupada(2, CIVIC, 1), servidor.vagas[2]!];

      tocar('Ocupar vaga');

      expect(await screen.findByText('Outra pessoa ocupou a Vaga 02 antes.')).toBeTruthy();
      expect(anunciar).toHaveBeenCalledWith('Outra pessoa ocupou a Vaga 02 antes.');
      expect(await screen.findByText('3 de 3 ocupadas')).toBeTruthy();
      expect(screen.queryByText('Selecionar veículo')).toBeNull();
    });

    it('should keep the choice on a connection failure and resend it', async () => {
      await abrirInicio();
      await chegarNaConfirmacao();
      servidor.ocupar = semRede;

      tocar('Ocupar vaga');

      expect(await screen.findByText('Não foi possível ocupar a vaga')).toBeTruthy();
      expect(anunciar).toHaveBeenCalledWith(
        'Não foi possível ocupar a vaga. A Vaga 02 continua livre.',
      );
      expect(screen.queryByText(/Outra pessoa/)).toBeNull();

      servidor.ocupar = undefined;
      tocar('Tentar novamente, ocupar a Vaga 02');

      expect(await screen.findByText('3 de 3 ocupadas')).toBeTruthy();
      expect(chamadas('PUT', '/vagas/2/ocupacao')).toHaveLength(2);
    });

    it('should stay on the vehicle step when the API says the car is in another slot', async () => {
      await abrirInicio();
      await chegarNaConfirmacao();
      servidor.ocupar = recusa409('VEICULO_EM_OUTRA_VAGA');
      servidor.vagas = [ocupada(1, ONIX, 1), livre(2), servidor.vagas[2]!];

      tocar('Ocupar vaga');

      expect(await screen.findByText('O Onix · RBA2C45 já está na Vaga 01.')).toBeTruthy();
      expect(screen.getByText('Selecionar veículo')).toBeTruthy();
      expect(screen.queryByText('Ocupar a Vaga 02?')).toBeNull();
    });

    it('should not offer confirmation for a car already in a slot', async () => {
      servidor.veiculos = () => fakeResponse(200, [CIVIC]);
      await abrirInicio();
      await escolherCliente();

      fireEvent.press(
        await screen.findByRole('button', { name: 'Honda Civic, placa ABC1D23, na Vaga 01' }),
      );

      expect(screen.getByText('O Civic · ABC1D23 já está na Vaga 01.')).toBeTruthy();
      expect(screen.queryByText('Ocupar a Vaga 02?')).toBeNull();
    });

    it('should explain a client without vehicles and let another one be chosen', async () => {
      servidor.veiculos = () => fakeResponse(200, []);
      await abrirInicio();
      await escolherCliente();

      expect(await screen.findByText('Carlos Ficticio não tem veículo cadastrado.')).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Ocupar vaga' })).toBeNull();
      tocar('Escolher outro cliente');

      expect(await screen.findByText('Selecionar cliente')).toBeTruthy();
      expect(chamadas('PUT', '/ocupacao')).toHaveLength(0);
    });

    it('should open the vehicle registration of a client without vehicles', async () => {
      servidor.veiculos = () => fakeResponse(200, []);
      await abrirInicio();
      await escolherCliente();

      fireEvent.press(
        await screen.findByRole('button', { name: 'Adicionar veículo para Carlos Ficticio' }),
      );

      expect(mockPush).toHaveBeenCalledWith({
        pathname: '/clientes/[clienteId]/veiculos/novo',
        params: { clienteId: '7' },
      });
    });

    it('should say no client was found and keep the term editable', async () => {
      await abrirInicio();
      tocar(OCUPAR_02);
      await screen.findByText(CLIENTE.nome);
      servidor.clientes = () => pagina([]);
      const busca = screen.getByLabelText('Buscar cliente por nome, telefone ou e-mail');

      fireEvent.changeText(busca, 'zzz');
      fireEvent(busca, 'submitEditing');

      expect(await screen.findByText('Nenhum cliente encontrado')).toBeTruthy();
      expect(anunciar).toHaveBeenCalledWith('Nenhum cliente encontrado');
      expect(screen.getByLabelText('Buscar cliente por nome, telefone ou e-mail').props.value).toBe(
        'zzz',
      );
    });

    it.each([
      ['clientes', 'Não foi possível carregar os clientes'],
      ['veiculos', 'Não foi possível carregar os veículos'],
    ] as const)(
      'should show the %s query error with retry, not an empty list',
      async (rota, erro) => {
        const original = servidor[rota];
        servidor[rota] = semRede;
        await abrirInicio();
        tocar(OCUPAR_02);
        if (rota === 'veiculos') {
          fireEvent.press(await screen.findByText(CLIENTE.nome));
        }
        expect(await screen.findByText(erro)).toBeTruthy();
        expect(screen.queryByText(/não tem veículo|Nenhum cliente/)).toBeNull();

        servidor[rota] = original;
        tocar('Tentar novamente');

        await waitFor(() => expect(screen.queryByText(erro)).toBeNull());
      },
    );

    it.each(['na busca', 'na confirmação'])(
      'should send nothing when the flow is cancelled %s',
      async (etapa) => {
        await abrirInicio();
        if (etapa === 'na busca') {
          tocar(OCUPAR_02);
        } else {
          await chegarNaConfirmacao();
          cancelar();
        }

        cancelar();

        expect(screen.queryByText('Selecionar cliente')).toBeNull();
        expect(screen.queryByText('Selecionar veículo')).toBeNull();
        expect(chamadas('PUT', '/ocupacao')).toHaveLength(0);
      },
    );

    it('should not store nor log client or vehicle data, even on failures', async () => {
      const gravar = jest.spyOn(SecureStore, 'setItemAsync');
      const logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map((nivel) =>
        jest.spyOn(console, nivel),
      );
      await abrirInicio();
      await chegarNaConfirmacao();
      servidor.ocupar = semRede;
      tocar('Ocupar vaga');
      await screen.findByText('Não foi possível ocupar a vaga');

      servidor.ocupar = undefined;
      tocar('Tentar novamente, ocupar a Vaga 02');
      await screen.findByText('3 de 3 ocupadas');
      servidor.liberar = semRede;
      tocar(LIBERAR_01);
      tocar('Liberar vaga');
      await screen.findByText('Não foi possível liberar a vaga');

      expect(gravar).not.toHaveBeenCalled();
      expect(JSON.stringify(logs.map((log) => log.mock.calls))).not.toMatch(
        /Carlos|Marina|RBA2C45|ABC1D23|ocupadaDesde/,
      );
      logs.forEach((log) => log.mockRestore());
    });

    it.each(['ocupar', 'liberar'])(
      'should return the focus to the origin slot when the %s flow is closed',
      async (fluxo) => {
        const focar = jest.spyOn(AccessibilityInfo, 'setAccessibilityFocus');
        const origem = fluxo === 'ocupar' ? OCUPAR_02 : LIBERAR_01;
        await abrirInicio();
        tocar(origem);
        await screen.findByText(fluxo === 'ocupar' ? CLIENTE.nome : 'Liberar a Vaga 01?');
        focar.mockClear();
        jest.mocked(findNodeHandle).mockClear();

        cancelar();

        expect(focar).toHaveBeenCalledWith(42);
        const alvo = jest.mocked(findNodeHandle).mock.lastCall?.[0] as unknown as {
          readonly props: { readonly accessibilityLabel: string };
        };
        expect(alvo.props.accessibilityLabel).toMatch(origem);
      },
    );
  });

  describe('liberar vaga', () => {
    async function abrirLiberacao(): Promise<void> {
      await abrirInicio();
      tocar(LIBERAR_01);
      await screen.findByText('Liberar a Vaga 01?');
    }

    it('should release after confirmation and announce the success', async () => {
      await abrirLiberacao();

      tocar('Liberar vaga');

      expect(await screen.findByText('1 de 3 ocupadas')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Vaga 01, livre. Ocupar.' })).toBeTruthy();
      expect(anunciar).toHaveBeenCalledWith('Vaga 01 liberada. 1 de 3 vagas ocupadas.');
    });

    it('should send nothing when the confirmation is cancelled', async () => {
      await abrirLiberacao();

      cancelar();

      expect(screen.queryByText('Liberar a Vaga 01?')).toBeNull();
      expect(chamadas('DELETE', '/ocupacao')).toHaveLength(0);
    });

    it('should send a single request when confirm is tapped twice', async () => {
      await abrirLiberacao();
      servidor.liberar = () => new Promise<Response>(() => undefined);
      const confirmar = screen.getByRole('button', { name: 'Liberar vaga' });

      fireEvent.press(confirmar);
      fireEvent.press(confirmar);

      expect(chamadas('DELETE', '/ocupacao')).toHaveLength(1);
    });

    it('should keep the slot occupied on failure and allow retrying', async () => {
      await abrirLiberacao();
      servidor.liberar = semRede;

      tocar('Liberar vaga');

      expect(await screen.findByText('Não foi possível liberar a vaga')).toBeTruthy();
      expect(anunciar).toHaveBeenCalledWith(
        'Não foi possível liberar a vaga. A Vaga 01 continua ocupada.',
      );
      expect(screen.getByText('2 de 3 ocupadas')).toBeTruthy();

      servidor.liberar = undefined;
      tocar('Tentar novamente, liberar a Vaga 01');

      expect(await screen.findByText('1 de 3 ocupadas')).toBeTruthy();
    });

    it('should explain a concurrent write (409) and reload', async () => {
      await abrirLiberacao();
      servidor.liberar = recusa409('GRAVACAO_SIMULTANEA');

      tocar('Liberar vaga');

      expect(
        await screen.findByText(
          'Outra gravação aconteceu ao mesmo tempo. Confira as vagas e tente de novo.',
        ),
      ).toBeTruthy();
      expect(screen.queryByText('Liberar a Vaga 01?')).toBeNull();
    });
  });

  describe('bordas de QA', () => {
    const AGORA = new Date('2026-12-25T12:00:00Z');

    function segmentosPreenchidos(): number {
      return screen
        .getAllByTestId('garage-occupancy-segment', { includeHiddenElements: true })
        .filter(
          (segmento) =>
            StyleSheet.flatten(segmento.props.style).backgroundColor === color.text.primary,
        ).length;
    }

    function ocupadaHa(segundos: number): VagaDaApi {
      return {
        ...ocupada(1, CIVIC, 0),
        ocupadaDesde: new Date(AGORA.getTime() - segundos * 1000).toISOString(),
      };
    }

    it('should fill two, then three, segments of the bar when a slot is occupied', async () => {
      await abrirInicio();
      expect(segmentosPreenchidos()).toBe(2);
      await chegarNaConfirmacao();

      tocar('Ocupar vaga');
      await screen.findByText('3 de 3 ocupadas');

      expect(segmentosPreenchidos()).toBe(3);
      expect(screen.getByText('Vaga 02 · há menos de 1 min')).toBeTruthy();
    });

    it('should drop to one filled segment and no time when a slot is released', async () => {
      await abrirInicio();
      tocar(LIBERAR_01);

      tocar('Liberar vaga');
      await screen.findByText('1 de 3 ocupadas');

      expect(segmentosPreenchidos()).toBe(1);
      expect(screen.queryByText(/Vaga 01 ·/)).toBeNull();
    });

    it('should offer no occupy action when the garage is full', async () => {
      servidor.vagas = [1, 2, 3].map((n) => ocupada(n, { ...CIVIC, id: n }, 5));

      await abrirInicio();

      expect(screen.getByText('3 de 3 ocupadas')).toBeTruthy();
      expect(screen.queryByRole('button', { name: /Ocupar\.$/ })).toBeNull();
    });

    it.each([
      [59, 'há menos de 1 min'],
      [59 * 60 + 59, 'há 59 min'],
      [23 * 3600 + 59 * 60, 'há 23 h'],
      [24 * 3600, 'há 1 dia'],
      [48 * 3600, 'há 2 dias'],
      [-3600, 'há menos de 1 min'],
    ])('should show the card time when %i seconds have passed', async (segundos, tempo) => {
      jest.useFakeTimers({
        now: AGORA,
        doNotFake: ['nextTick', 'queueMicrotask', 'setImmediate', 'setInterval', 'setTimeout'],
      });
      try {
        servidor.vagas = [ocupadaHa(segundos), livre(2), livre(3)];

        await abrirInicio();

        expect(screen.getByText(`Vaga 01 · ${tempo}`)).toBeTruthy();
      } finally {
        jest.useRealTimers();
      }
    });

    it.each([
      ['ausente', undefined],
      ['nula', null],
      ['sem fuso', '2026-12-25T10:00:00'],
      ['texto qualquer', '<script>'],
      ['número', 0],
    ])('should keep every slot when the entry date is %s', async (_caso, ocupadaDesde) => {
      servidor.lerVagas = () =>
        fakeResponse(200, [{ ...ocupada(1, CIVIC, 1), ocupadaDesde }, livre(2), livre(3)]);

      await abrirInicio();

      expect(screen.getByText('Vaga 01 · Tempo não informado')).toBeTruthy();
      expect(screen.getByText('Civic · ABC1D23')).toBeTruthy();
      expect(screen.getAllByRole('button', { name: /livre\. Ocupar\.$/ })).toHaveLength(2);
    });

    it.each([403, 500])(
      'should report a failure, not a conflict, when occupying answers %i',
      async (status) => {
        await abrirInicio();
        await chegarNaConfirmacao();
        servidor.ocupar = () => fakeResponse(status, {});

        tocar('Ocupar vaga');

        expect(await screen.findByText('Não foi possível ocupar a vaga')).toBeTruthy();
        expect(screen.getByText('2 de 3 ocupadas')).toBeTruthy();
      },
    );

    it('should say the record no longer exists when occupying answers 404', async () => {
      await abrirInicio();
      await chegarNaConfirmacao();
      servidor.ocupar = () => fakeResponse(404, {});

      tocar('Ocupar vaga');

      expect(await screen.findByText(/Esse registro não existe mais/)).toBeTruthy();
    });

    it('should expire the session when occupying answers 401', async () => {
      const tratarSessaoExpirada = jest.fn(async () => undefined);
      jest.mocked(useAuth).mockReturnValue({
        tokenAtual: 'token-de-teste',
        tratarSessaoExpirada,
      } as unknown as ReturnType<typeof useAuth>);
      await abrirInicio();
      await chegarNaConfirmacao();
      servidor.ocupar = () => fakeResponse(401, {});

      tocar('Ocupar vaga');

      await waitFor(() => expect(tratarSessaoExpirada).toHaveBeenCalled());
    });

    it('should hide the bar from screen readers and speak the count once', async () => {
      await abrirInicio();

      // Some das consultas acessíveis, mas continua desenhada.
      expect(screen.queryByTestId('garage-occupancy-bar')).toBeNull();
      const barra = screen.getByTestId('garage-occupancy-bar', { includeHiddenElements: true });

      expect(barra.props.accessibilityElementsHidden).toBe(true);
      expect(barra.props.importantForAccessibility).toBe('no-hide-descendants');
      expect(screen.getAllByLabelText('2 de 3 vagas ocupadas')).toHaveLength(1);
    });

    it.each([
      ['ocupar', 'Ocupar vaga', /^Vaga 02, ocupada/],
      ['liberar', 'Liberar vaga', 'Vaga 01, livre. Ocupar.'],
    ] as const)(
      'should return the focus to the origin slot when %s succeeds',
      async (fluxo, confirmar, rotulo) => {
        const focar = jest.spyOn(AccessibilityInfo, 'setAccessibilityFocus');
        await abrirInicio();
        if (fluxo === 'ocupar') {
          await chegarNaConfirmacao();
        } else {
          tocar(LIBERAR_01);
        }
        focar.mockClear();
        jest.mocked(findNodeHandle).mockClear();

        tocar(confirmar);
        await waitFor(() => expect(focar).toHaveBeenCalled());

        const alvo = jest.mocked(findNodeHandle).mock.lastCall?.[0] as unknown as {
          readonly props: { readonly accessibilityLabel: string };
        };
        expect(alvo.props.accessibilityLabel).toMatch(rotulo);
      },
    );

    // Defeito conhecido (QA-F53-02): a contagem anunciada sai da lista de quando se tocou
    // em confirmar. Quando for corrigido, este teste passa a falhar: troque por `it`.
    it.failing(
      'should announce the current count when a reload lands while releasing',
      async () => {
        await abrirInicio();
        let entregarLeitura: (resposta: Response) => void = () => undefined;
        let entregarLiberacao: (resposta: Response) => void = () => undefined;
        servidor.lerVagas = () => new Promise<Response>((ok) => (entregarLeitura = ok));
        servidor.liberar = () => new Promise<Response>((ok) => (entregarLiberacao = ok));
        tocar(LIBERAR_01);
        tocar('Liberar vaga');
        // Outro aparelho já tinha liberado a Vaga 03.
        await act(async () =>
          entregarLeitura(fakeResponse(200, [servidor.vagas[0]!, livre(2), livre(3)])),
        );
        servidor.lerVagas = () => fakeResponse(200, [livre(1), livre(2), livre(3)]);

        await act(async () => entregarLiberacao(fakeResponse(204)));
        await screen.findByText('0 de 3 ocupadas');

        expect(anunciar).toHaveBeenCalledWith('Vaga 01 liberada. 0 de 3 vagas ocupadas.');
      },
    );
  });
});
