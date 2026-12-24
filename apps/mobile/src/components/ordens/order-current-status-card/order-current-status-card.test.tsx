import { render, screen } from '@testing-library/react-native';

import { OrderCurrentStatusCard } from './order-current-status-card';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('OrderCurrentStatusCard', () => {
  it('should show the order number and status and read them together', () => {
    render(<OrderCurrentStatusCard ordemId={207} status="AGUARDANDO_PECA" />);

    expect(screen.getByText('OS #0207 · Status atual')).toBeTruthy();
    expect(screen.getByText('AGUARDANDO PEÇA')).toBeTruthy();
    expect(screen.getByLabelText('OS #0207, status atual: Aguardando peça')).toBeTruthy();
  });
});
