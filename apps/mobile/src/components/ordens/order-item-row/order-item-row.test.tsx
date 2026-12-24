import { fireEvent, render, screen } from '@testing-library/react-native';

import { OrderItemRow } from './order-item-row';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('OrderItemRow', () => {
  it('should show the quantity, the frozen unit value and the subtotal from the API', () => {
    render(<OrderItemRow nome="Pastilha" quantidade={3} valor={10} subtotal={29.9} />);

    expect(screen.getByText(/^3 × R\$\s10,00$/)).toBeTruthy();
    expect(screen.getByText(/^R\$\s29,90$/)).toBeTruthy();
  });

  it('should offer removal by the item name only when it can be removed', () => {
    const onRemover = jest.fn();
    const linha = (remover?: () => void) => (
      <OrderItemRow nome="Pastilha" quantidade={1} valor={10} subtotal={10} onRemover={remover} />
    );
    const tela = render(linha(onRemover));

    fireEvent.press(screen.getByRole('button', { name: 'Remover Pastilha' }));
    tela.rerender(linha());

    expect(onRemover).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('should disable removal while another change is being saved', () => {
    render(
      <OrderItemRow
        nome="Pastilha"
        quantidade={1}
        valor={10}
        subtotal={10}
        onRemover={jest.fn()}
        bloqueado
      />,
    );

    expect(screen.getByRole('button', { name: 'Remover Pastilha', disabled: true })).toBeTruthy();
  });

  it('should be read as one block that says the value is frozen', () => {
    render(<OrderItemRow nome="Pastilha" quantidade={3} valor={10} subtotal={30} />);

    expect(
      screen.getByLabelText(/^Pastilha, 3 vezes R\$\s10,00, total R\$\s30,00, valor congelado$/),
    ).toBeTruthy();
  });
});
