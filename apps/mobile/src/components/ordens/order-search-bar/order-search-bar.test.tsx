import { fireEvent, render, screen } from '@testing-library/react-native';

import { OrderSearchBar } from './order-search-bar';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('OrderSearchBar', () => {
  it('should report typing, submit and clear when the field is used', () => {
    const props = {
      value: 'ABC',
      onChangeText: jest.fn(),
      onSubmit: jest.fn(),
      onClear: jest.fn(),
      maxLength: 50,
    };
    render(<OrderSearchBar {...props} />);
    const campo = screen.getByLabelText('Buscar ordens por cliente ou placa');

    fireEvent.changeText(campo, 'ABC1');
    fireEvent(campo, 'submitEditing');
    fireEvent.press(screen.getByRole('button', { name: 'Limpar busca' }));

    expect(props.onChangeText).toHaveBeenCalledWith('ABC1');
    expect(props.onSubmit).toHaveBeenCalled();
    expect(props.onClear).toHaveBeenCalled();
  });
});
