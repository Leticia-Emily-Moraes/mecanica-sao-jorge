import { render, screen } from '@testing-library/react-native';
import { StyleSheet, Text, type ViewStyle } from 'react-native';

import { color } from '@/theme/tokens';

import { ListCard } from './list-card';

describe('ListCard', () => {
  it('should keep its surface and border when it is not focused', () => {
    render(
      <ListCard accessibilityLabel="Item">
        <Text>Item</Text>
      </ListCard>,
    );

    const estilo = StyleSheet.flatten<ViewStyle>(screen.getByTestId('list-card').props.style);

    expect(estilo.backgroundColor).toBe(color.surface.default);
    expect(estilo.borderColor).toBe(color.border.divider);
  });
});
