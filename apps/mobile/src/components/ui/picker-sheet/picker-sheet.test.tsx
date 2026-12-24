import { fireEvent, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { PickerSheet, type PickerSheetProps } from './picker-sheet';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

function renderSeletor(props: Partial<PickerSheetProps> = {}): void {
  renderWithSafeArea(
    <PickerSheet
      visible
      title="Selecione"
      closeLabel="Fechar"
      options={[{ id: 1, label: 'Ana' }]}
      selectedId={1}
      onSelect={jest.fn()}
      onClose={jest.fn()}
      {...props}
    />,
  );
}

describe('PickerSheet', () => {
  it('should mark the current option as checked when it is selected', () => {
    renderSeletor();

    expect(screen.getByRole('radio', { name: 'Ana' }).props.accessibilityState).toMatchObject({
      checked: true,
    });
  });

  it('should report the id when an option is pressed', () => {
    const onSelect = jest.fn();
    renderSeletor({ onSelect });

    fireEvent.press(screen.getByRole('radio', { name: 'Ana' }));

    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it('should close when the close button is pressed', () => {
    const onClose = jest.fn();
    renderSeletor({ onClose });

    fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));

    expect(onClose).toHaveBeenCalled();
  });

  it('should show the empty content when there is no option', () => {
    renderSeletor({ options: [], empty: <Text>Nada aqui</Text> });

    expect(screen.getByText('Nada aqui')).toBeTruthy();
  });
});
