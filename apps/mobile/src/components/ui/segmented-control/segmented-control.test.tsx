import { render, screen } from '@testing-library/react-native';
import { StyleSheet, type ViewStyle } from 'react-native';

import { color } from '@/theme/tokens';

import { SegmentedControl } from './segmented-control';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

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

  it.each([
    [true, 1],
    [false, 0],
  ])('should draw the check mark only when asked (%s)', (showCheck, quantidade) => {
    render(
      <SegmentedControl
        label="Forma"
        kind="radio"
        value="a"
        onChange={jest.fn()}
        showCheck={showCheck}
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
      />,
    );

    expect(screen.queryAllByTestId('segment-check', { includeHiddenElements: true })).toHaveLength(
      quantidade,
    );
  });

  it.each([
    [1, 'row'],
    [2.35, 'column'],
  ])('should lay the segments out by the font scale (%s)', (fontScale, direcao) => {
    const janela = jest
      .spyOn(jest.requireActual('react-native/Libraries/Utilities/useWindowDimensions'), 'default')
      .mockReturnValue({ width: 360, height: 740, scale: 1, fontScale });
    render(
      <SegmentedControl
        label="Seção"
        kind="tab"
        value="a"
        onChange={jest.fn()}
        options={[{ value: 'a', label: 'A' }]}
      />,
    );

    const grupo = StyleSheet.flatten<ViewStyle>(screen.getByLabelText('Seção').props.style);

    expect(grupo.flexDirection).toBe(direcao);
    janela.mockRestore();
  });
});
