import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { SelectField } from './select-field';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('SelectField', () => {
  it('should read label and chosen value as the accessible name when a value exists', () => {
    render(<SelectField label="Cliente" placeholder="Selecione" value="Ana" onPress={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'Cliente, Ana' })).toBeTruthy();
  });

  it('should include the error in the accessible name and show it when invalid', () => {
    render(
      <SelectField
        label="Cliente"
        placeholder="Selecione"
        errorMessage="Escolha o cliente."
        onPress={jest.fn()}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Cliente, Selecione, Escolha o cliente.' }),
    ).toBeTruthy();
    expect(screen.getByRole('alert')).toHaveTextContent('Escolha o cliente.');
  });

  it.each([
    ['without error', undefined, '#6E6A66'],
    ['with error', 'Escolha o cliente.', '#66625E'],
  ])('should draw the placeholder %s in a color that keeps AA', (_case, errorMessage, expected) => {
    render(
      <SelectField
        label="Cliente"
        placeholder="Selecione"
        errorMessage={errorMessage}
        onPress={jest.fn()}
      />,
    );

    expect(StyleSheet.flatten(screen.getByText('Selecione').props.style)).toMatchObject({
      color: expected,
    });
  });

  it('should not open when disabled', () => {
    const onPress = jest.fn();
    render(<SelectField label="Veículo" placeholder="Selecione" disabled onPress={onPress} />);

    fireEvent.press(screen.getByRole('button'));

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button').props.accessibilityState).toMatchObject({ disabled: true });
  });
});
