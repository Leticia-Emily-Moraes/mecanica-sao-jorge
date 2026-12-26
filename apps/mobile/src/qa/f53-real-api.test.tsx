/**
 * F53: a tela Início contra a API REAL da F48 (ver, ocupar, liberar e recusas).
 * Mock só nas bordas: `config/env`, sessão, navegação e ícones.
 *
 * Só roda com `QA_F53_API` (com `/api/v1`), `QA_F53_EMAIL` e `QA_F53_SENHA` no
 * ambiente, contra banco descartável com a garagem livre. Dados fictícios.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAuth } from '@/hooks/use-auth';
import InicioScreen from '@/screens/home/home-screen';
import { chamarApi } from '@/services/api-request';
import { autenticar } from '@/services/auth-service';
import { classificarRecusa, liberarVaga, listarVagas, ocuparVaga } from '@/services/garage-service';

const mockApi = process.env.QA_F53_API ?? '';
jest.mock('@/config/env', () => ({ getApiBaseUrl: (): string => mockApi }));
jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useFocusEffect: jest.fn(),
}));

const descrever = mockApi === '' ? describe.skip : describe;
const sinal = new AbortController().signal;
const sufixo = String(Date.now()).slice(-4);
const NOME = `Cliente Ficticio ${sufixo}`;
const PLACA = `GAR${sufixo}`;
const METRICAS = {
  frame: { x: 0, y: 0, width: 360, height: 740 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};
const ESPERA = { timeout: 5000 };

function cpfFicticio(): string {
  const digitos = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
  for (let i = 0; i < 2; i += 1) {
    const soma = digitos.reduce(
      (total, d, posicao) => total + d * (digitos.length + 1 - posicao),
      0,
    );
    digitos.push(((soma * 10) % 11) % 10);
  }
  return digitos.join('');
}

descrever('Início com a API real de vagas', () => {
  let token = '';
  let clienteId = 0;
  let veiculoId = 0;

  async function criar(caminho: string, corpo: unknown): Promise<number> {
    const criado = await chamarApi({
      caminho,
      metodo: 'POST',
      corpo,
      token,
      signal: sinal,
      guarda: (valor): valor is { id: number } =>
        typeof (valor as { id?: unknown } | undefined)?.id === 'number',
    });
    return criado.id;
  }

  async function recusaDe(chamada: Promise<unknown>): Promise<string> {
    return chamada.then(
      () => 'aceita',
      (erro: Parameters<typeof classificarRecusa>[0]) => classificarRecusa(erro),
    );
  }

  beforeAll(async () => {
    token = (await autenticar(process.env.QA_F53_EMAIL ?? '', process.env.QA_F53_SENHA ?? ''))
      .token;
    clienteId = await criar('/clientes', {
      nome: NOME,
      cpf: cpfFicticio(),
      telefone: '11900000000',
    });
    veiculoId = await criar(`/clientes/${clienteId}/veiculos`, {
      placa: PLACA,
      marca: 'Marca QA',
      modelo: 'Modelo QA',
      ano: 2020,
    });
  });

  beforeEach(() => {
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: token,
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
  });

  it('should occupy and release a slot through the screen', async () => {
    const vagas = await listarVagas(token, sinal);
    const total = vagas.length;
    render(
      <SafeAreaProvider initialMetrics={METRICAS}>
        <InicioScreen />
      </SafeAreaProvider>,
    );

    fireEvent.press(
      await screen.findByRole('button', { name: 'Vaga 01, livre. Ocupar.' }, ESPERA),
    );
    fireEvent.changeText(
      screen.getByLabelText('Buscar cliente por nome, telefone ou e-mail'),
      NOME,
    );
    fireEvent.press(await screen.findByText(NOME, {}, ESPERA));
    fireEvent.press(
      await screen.findByRole(
        'button',
        { name: `Marca QA Modelo QA, placa ${PLACA}, disponível` },
        ESPERA,
      ),
    );
    fireEvent.press(screen.getByRole('button', { name: 'Ocupar vaga' }));

    expect(await screen.findByText(`1 de ${total} ocupadas`, {}, ESPERA)).toBeTruthy();
    expect(screen.getByText('Vaga 01 · há menos de 1 min')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: /^Vaga 01, ocupada/ }));
    fireEvent.press(screen.getByRole('button', { name: 'Liberar vaga' }));

    expect(await screen.findByText(`0 de ${total} ocupadas`, {}, ESPERA)).toBeTruthy();
  });

  it('should classify the refusals of the real API by their code', async () => {
    const [primeira, segunda] = await listarVagas(token, sinal);
    const ocupada = await ocuparVaga(primeira!.id, veiculoId, token, sinal);

    expect(ocupada.ocupadaDesde).toMatch(/(Z|[+-]\d{2}:\d{2})$/);
    expect(await recusaDe(ocuparVaga(primeira!.id, veiculoId, token, sinal))).not.toBe('falha');
    expect(await recusaDe(ocuparVaga(segunda!.id, veiculoId, token, sinal))).toBe(
      'veiculoEmOutraVaga',
    );
    expect(await recusaDe(ocuparVaga(999999, veiculoId, token, sinal))).toBe('naoEncontrado');

    await liberarVaga(primeira!.id, token, sinal);
    // Liberar vaga já livre é 204 no contrato, não 409 (divergência D8).
    await expect(liberarVaga(primeira!.id, token, sinal)).resolves.toBeUndefined();
  });
});
