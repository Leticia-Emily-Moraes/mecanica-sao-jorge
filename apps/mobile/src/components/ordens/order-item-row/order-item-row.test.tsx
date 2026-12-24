import { render, screen } from '@testing-library/react-native';

import { OrderItemRow } from './order-item-row';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('OrderItemRow', () => {
  it('should show the quantity, the frozen unit value and the subtotal from the API', () => {
    render(<OrderItemRow nome="Pastilha" quantidade={3} valor={10} subtotal={29.9} />);

    expect(screen.getByText(/^3 × R\$\s10,00$/)).toBeTruthy();
    expect(screen.getByText(/^R\$\s29,90$/)).toBeTruthy();
  });

  it('should be read as one block that says the value is frozen', () => {
    render(<OrderItemRow nome="Pastilha" quantidade={3} valor={10} subtotal={30} />);

    expect(
      screen.getByLabelText(/^Pastilha, 3 vezes R\$\s10,00, total R\$\s30,00, valor congelado$/),
    ).toBeTruthy();
  });
});
