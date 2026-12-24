import { screen } from '@testing-library/react-native';
import { StatusBar } from 'expo-status-bar';
import { Modal } from 'react-native';

import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { PickerPanel } from './picker-panel';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('PickerPanel', () => {
  it('should list the options without opening a modal of its own', () => {
    renderWithSafeArea(
      <PickerPanel
        title="Escolher peça"
        closeLabel="Fechar"
        options={[{ id: 1, label: 'Pastilha' }]}
        selectedId={null}
        onSelect={jest.fn()}
        onClose={jest.fn()}
      />,
    );

    expect(screen.getByRole('header', { name: 'Escolher peça' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Pastilha' })).toBeTruthy();
    expect(screen.UNSAFE_queryByType(Modal)).toBeNull();
  });

  it('should use dark status bar icons over the light sheet', () => {
    renderWithSafeArea(
      <PickerPanel
        title="Escolher peça"
        closeLabel="Fechar"
        options={[]}
        selectedId={null}
        onSelect={jest.fn()}
        onClose={jest.fn()}
      />,
    );

    expect(screen.UNSAFE_getByType(StatusBar).props.style).toBe('dark');
  });
});
