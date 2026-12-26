import { fireEvent, render, screen } from '@testing-library/react-native';

import { StateCard } from './state-card';

describe('StateCard', () => {
  it('should offer the action with its accessible name', () => {
    const onPress = jest.fn();
    render(
      <StateCard
        title="Falhou"
        message="Tente de novo."
        action={{ label: 'Tentar', accessibilityLabel: 'Tentar, carregar', onPress }}
      />,
    );

    fireEvent.press(screen.getByRole('button', { name: 'Tentar, carregar' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('should be read as one block when there is no action', () => {
    render(<StateCard testID="cartao" title="Vazio" message="Nada aqui." />);

    expect(screen.getByTestId('cartao').props.accessible).toBe(true);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
