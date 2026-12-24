/**
 * QA da F36 (US-CAT-FRONT, CAT-08, PEC-06 e CAT-07): a recusa leva o foco ao
 * primeiro campo inválido. A validação é local: nada vai à rede.
 */
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { TextInput } from 'react-native';

import { useAuth } from '@/hooks/use-auth';
import { selecionarPeca } from '@/navigation/selected-catalog-item';
import PartCreateScreen from '@/screens/part-create/part-create-screen';
import ServiceCreateScreen from '@/screens/service-create/service-create-screen';
import StockMovementScreen from '@/screens/stock-movement/stock-movement-screen';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn(), dismissTo: jest.fn() }),
  useNavigation: () => ({ addListener: () => () => undefined, dispatch: jest.fn() }),
  useLocalSearchParams: () => ({ pecaId: '7' }),
  useFocusEffect: jest.fn(),
}));

let focar: jest.SpyInstance;

function camposFocados(): unknown[] {
  return focar.mock.contexts.map(
    (campo) => (campo as { props: { accessibilityLabel?: string } }).props.accessibilityLabel,
  );
}

function digitar(rotulo: RegExp, valor: string): void {
  fireEvent.changeText(screen.getByLabelText(rotulo), valor);
}

async function recusar(botao: string, esperado: RegExp): Promise<void> {
  fireEvent.press(screen.getByRole('button', { name: botao }));
  await waitFor(() => expect(camposFocados()).toHaveLength(1));
  expect(camposFocados()[0]).toMatch(esperado);
}

function abrir(tela: ReactElement): void {
  renderWithSafeArea(tela);
}

describe('foco no primeiro campo inválido do catálogo', () => {
  beforeEach(() => {
    (useAuth as jest.MockedFunction<typeof useAuth>).mockReturnValue({
      token: 'token-ficticio',
      signOut: jest.fn(),
    } as unknown as ReturnType<typeof useAuth>);
    selecionarPeca({
      id: 7,
      nome: 'Peca ficticia',
      codigo: 'FIC-7',
      precoVenda: 10,
      quantidadeEstoque: 3,
      estoqueMinimo: 1,
      estoqueBaixo: false,
    });
    focar = jest.spyOn(TextInput.prototype, 'focus');
  });

  afterEach(() => {
    focar.mockRestore();
  });

  it('should focus the service name when the form is saved empty', async () => {
    abrir(<ServiceCreateScreen />);

    await recusar('Salvar', /^Nome do serviço/);
  });

  it('should focus the labour value when only the name is filled', async () => {
    abrir(<ServiceCreateScreen />);
    digitar(/^Nome do serviço/, 'Servico ficticio');

    await recusar('Salvar', /^Valor da mão de obra/);
  });

  it('should focus the part cost when name and code are filled', async () => {
    abrir(<PartCreateScreen />);
    digitar(/^Nome da peça/, 'Peca ficticia');
    digitar(/^Código/, 'FIC-1');

    await recusar('Salvar', /^Custo/);
  });

  it('should focus the quantity when the type is chosen and the rest is empty', async () => {
    abrir(<StockMovementScreen />);
    fireEvent.press(screen.getByRole('radio', { name: /Entrada/ }));

    await recusar('Registrar movimentação', /^Quantidade/);
  });

  it('should focus the reason when only the reason is missing', async () => {
    abrir(<StockMovementScreen />);
    fireEvent.press(screen.getByRole('radio', { name: /Entrada/ }));
    digitar(/^Quantidade/, '2');

    await recusar('Registrar movimentação', /^Motivo/);
  });
});
