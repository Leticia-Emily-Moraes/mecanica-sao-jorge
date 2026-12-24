import { screen } from '@testing-library/react-native';
import { Modal, Text } from 'react-native';

import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { BottomSheet } from './bottom-sheet';

describe('BottomSheet', () => {
  it('should show the title as a header above the content', () => {
    renderWithSafeArea(
      <BottomSheet visible title="Adicionar peça" onClose={jest.fn()}>
        <Text>Formulário</Text>
      </BottomSheet>,
    );

    expect(screen.getByRole('header', { name: 'Adicionar peça' })).toBeTruthy();
    expect(screen.getByText('Formulário')).toBeTruthy();
  });

  it('should replace the sheet with the full screen content in the same modal', () => {
    renderWithSafeArea(
      <BottomSheet
        visible
        title="Adicionar peça"
        onClose={jest.fn()}
        fullScreen={<Text>Catálogo</Text>}
      >
        <Text>Formulário</Text>
      </BottomSheet>,
    );

    expect(screen.getByText('Catálogo')).toBeTruthy();
    expect(screen.queryByText('Formulário')).toBeNull();
    expect(screen.UNSAFE_getAllByType(Modal)).toHaveLength(1);
  });

  it('should close on the system back request', () => {
    const onClose = jest.fn();
    renderWithSafeArea(
      <BottomSheet visible title="Adicionar peça" onClose={onClose}>
        <Text>Formulário</Text>
      </BottomSheet>,
    );

    screen.UNSAFE_getByType(Modal).props.onRequestClose();

    expect(onClose).toHaveBeenCalled();
  });
});
