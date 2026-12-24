import { render, screen } from '@testing-library/react-native';
import { StyleSheet, type ViewStyle } from 'react-native';

import { color } from '@/theme/tokens';

import { SegmentedControl } from './segmented-control';

describe('SegmentedControl', () => {
  it('should keep the brand background on the selected segment when it is not focused', () => {
    render(
      <SegmentedControl
        label="Seção"
        kind="tab"
        value="a"
        onChange={jest.fn()}
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
      />,
    );

    const estilo = StyleSheet.flatten<ViewStyle>(
      screen.getByRole('tab', { name: 'A' }).props.style,
    );

    expect(estilo.backgroundColor).toBe(color.surface.brand);
  });
});
