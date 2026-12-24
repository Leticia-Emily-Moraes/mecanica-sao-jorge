import { fireEvent, screen } from '@testing-library/react-native';

import type { OpcoesDeVeiculo } from '@/hooks/use-order-vehicle-options';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { OrderVehicleField } from './order-vehicle-field';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

function renderCampo(opcoes: OpcoesDeVeiculo, onRetry = jest.fn()): void {
  renderWithSafeArea(
    <OrderVehicleField
      opcoes={opcoes}
      veiculoId={null}
      nomeDoCliente="Cliente Ficticio"
      disabled={false}
      onSelect={jest.fn()}
      onRetry={onRetry}
    />,
  );
}

function desabilitado(): boolean {
  return screen.getByTestId('select-field-box').props.accessibilityState.disabled as boolean;
}

describe('OrderVehicleField', () => {
  it('should stay disabled and ask for the client first when none is chosen', () => {
    renderCampo({ tipo: 'semCliente' });

    expect(screen.getByText('Escolha o cliente primeiro')).toBeTruthy();
    expect(desabilitado()).toBe(true);
  });

  it('should warn with the client name when the client has no vehicle', () => {
    renderCampo({ tipo: 'sucesso', veiculos: [] });

    expect(screen.getByText(/^Cliente Ficticio ainda não tem veículo/)).toBeTruthy();
    expect(desabilitado()).toBe(true);
  });

  it('should offer retry when the vehicles fail to load', () => {
    const onRetry = jest.fn();
    renderCampo({ tipo: 'erro' }, onRetry);

    fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(onRetry).toHaveBeenCalled();
  });
});
