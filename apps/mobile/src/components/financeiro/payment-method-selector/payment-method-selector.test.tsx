import { fireEvent, render, screen } from '@testing-library/react-native';

import { PaymentMethodSelector } from './payment-method-selector';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('PaymentMethodSelector', () => {
  it('should offer the four payment methods as radios', () => {
    render(<PaymentMethodSelector value={null} onChange={jest.fn()} />);

    for (const nome of ['Dinheiro', 'Pix', 'Cartão', 'Boleto']) {
      expect(screen.getByRole('radio', { name: nome })).toBeTruthy();
    }
    expect(screen.queryByRole('radio', { checked: true })).toBeNull();
  });

  it('should expose the selected method as checked', () => {
    render(<PaymentMethodSelector value="PIX" onChange={jest.fn()} />);

    expect(screen.getByRole('radio', { checked: true, name: 'Pix' })).toBeTruthy();
  });

  it('should return the API value of the pressed method', () => {
    const onChange = jest.fn();
    render(<PaymentMethodSelector value={null} onChange={onChange} />);

    fireEvent.press(screen.getByRole('radio', { name: 'Cartão' }));

    expect(onChange).toHaveBeenCalledWith('CARTAO');
  });

  it('should show the error message next to the options', () => {
    render(
      <PaymentMethodSelector
        value={null}
        onChange={jest.fn()}
        errorMessage="Selecione a forma de pagamento."
      />,
    );

    expect(screen.getByText('Selecione a forma de pagamento.')).toBeTruthy();
  });

  it('should ignore presses when disabled', () => {
    const onChange = jest.fn();
    render(<PaymentMethodSelector value={null} onChange={onChange} disabled />);

    fireEvent.press(screen.getByRole('radio', { name: 'Pix' }));

    expect(onChange).not.toHaveBeenCalled();
  });
});
