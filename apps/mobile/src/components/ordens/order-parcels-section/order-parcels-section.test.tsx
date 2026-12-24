import { render, screen } from '@testing-library/react-native';

import { OrderParcelsSection } from './order-parcels-section';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('OrderParcelsSection', () => {
  it('should say parcels come after finishing when the order is in progress', () => {
    render(<OrderParcelsSection status="EM_ANDAMENTO" />);

    expect(screen.getByRole('header', { name: 'Parcelas' })).toBeTruthy();
    expect(screen.getByText(/quando a OS for finalizada/)).toBeTruthy();
  });

  it('should say a cancelled order has no parcels', () => {
    render(<OrderParcelsSection status="CANCELADA" />);

    expect(screen.getByText(/^OS cancelada não tem parcelas/)).toBeTruthy();
  });

  it.each(['FINALIZADA', 'ENTREGUE'] as const)('should render nothing when %s', (status) => {
    render(<OrderParcelsSection status={status} />);

    expect(screen.toJSON()).toBeNull();
  });
});
