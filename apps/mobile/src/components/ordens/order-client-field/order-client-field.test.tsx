import { fireEvent, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import type { OrderClientOptions } from '@/hooks/use-order-client-options';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { OrderClientField } from './order-client-field';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('react-native/Libraries/ReactNative/RendererProxy', () => ({
  ...jest.requireActual('react-native/Libraries/ReactNative/RendererProxy'),
  findNodeHandle: jest.fn((ref: unknown) => (ref ? 42 : null)),
}));

function opcoes(estado: OrderClientOptions['estado']): OrderClientOptions {
  return {
    estado,
    termo: '',
    termoAplicado: '',
    cargaInicial: 'pronto',
    alterarTermo: jest.fn(),
    limpar: jest.fn(),
    buscarAgora: jest.fn(),
    carregarMais: jest.fn(),
    tentarNovamente: jest.fn(),
    atualizar: jest.fn(),
  };
}

function abrir(valor: OrderClientOptions, onSelect = jest.fn()): void {
  renderWithSafeArea(
    <OrderClientField cliente={null} opcoes={valor} disabled={false} onSelect={onSelect} />,
  );
  fireEvent.press(screen.getByTestId('select-field-box'));
}

describe('OrderClientField', () => {
  it('should list only the names and report the chosen client', () => {
    const onSelect = jest.fn();
    abrir(
      opcoes({
        tipo: 'sucesso',
        itens: [{ id: 7, nome: 'Cliente Ficticio' }],
        total: 1,
        temMais: false,
        carregandoMais: false,
        falhaAoCarregarMais: false,
        atualizando: false,
        falhaAoAtualizar: false,
      }),
      onSelect,
    );

    fireEvent.press(screen.getByRole('radio', { name: 'Cliente Ficticio' }));

    expect(onSelect).toHaveBeenCalledWith({ id: 7, nome: 'Cliente Ficticio' });
  });

  it('should say no client matches when the search has no result', () => {
    abrir(opcoes({ tipo: 'semResultado' }));

    expect(screen.getByText('Nenhum cliente encontrado.')).toBeTruthy();
  });

  it('should return focus to the field when the picker closes', () => {
    const setFocusSpy = jest.spyOn(AccessibilityInfo, 'setAccessibilityFocus');
    abrir(opcoes({ tipo: 'semResultado' }));

    fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));

    expect(setFocusSpy).toHaveBeenCalledWith(42);
  });

  it('should offer retry inside the picker when the search fails', () => {
    const valor = opcoes({ tipo: 'erroConexao' });
    abrir(valor);

    fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(valor.tentarNovamente).toHaveBeenCalled();
  });
});
