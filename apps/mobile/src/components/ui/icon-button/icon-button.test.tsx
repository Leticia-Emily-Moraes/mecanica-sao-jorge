import { Ionicons } from '@expo/vector-icons';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { createRef } from 'react';
import type { View } from 'react-native';

import { hasFocusRing } from '@/test-utils/has-focus-ring';

import { IconButton } from './icon-button';

describe('IconButton', () => {
  it('should expose the button role with the accessibility label as name', () => {
    render(
      <IconButton icon="eye-off-outline" accessibilityLabel="Mostrar senha" onPress={jest.fn()} />,
    );

    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toBeTruthy();
  });

  it('should call onPress when pressed', () => {
    const onPress = jest.fn();
    render(
      <IconButton icon="eye-off-outline" accessibilityLabel="Mostrar senha" onPress={onPress} />,
    );

    fireEvent.press(screen.getByRole('button', { name: 'Mostrar senha' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('should not call onPress and report disabled when disabled', () => {
    const onPress = jest.fn();
    render(
      <IconButton
        icon="eye-off-outline"
        accessibilityLabel="Mostrar senha"
        onPress={onPress}
        disabled
      />,
    );

    fireEvent.press(screen.getByRole('button', { name: 'Mostrar senha', disabled: true }));

    expect(onPress).not.toHaveBeenCalled();
  });

  it('should paint the icon red only in the danger tone', () => {
    const icone = (tone?: 'danger'): unknown => {
      const tela = render(
        <IconButton
          icon="trash-outline"
          accessibilityLabel="Remover"
          onPress={jest.fn()}
          tone={tone}
        />,
      );
      const cor: unknown = tela.UNSAFE_getByType(Ionicons).props.color;
      tela.unmount();
      return cor;
    };

    expect(icone('danger')).not.toBe(icone());
  });

  it('should hand its control to the trigger ref', () => {
    const triggerRef = createRef<View>();

    render(
      <IconButton
        icon="trash-outline"
        accessibilityLabel="Remover"
        onPress={jest.fn()}
        triggerRef={triggerRef}
      />,
    );

    expect(triggerRef.current).not.toBeNull();
  });

  it('should draw the focus ring only while focused', () => {
    render(
      <IconButton icon="eye-off-outline" accessibilityLabel="Mostrar senha" onPress={jest.fn()} />,
    );
    const button = screen.getByRole('button', { name: 'Mostrar senha' });

    expect(hasFocusRing(button)).toBe(false);

    fireEvent(button, 'focus');
    expect(hasFocusRing(screen.getByRole('button', { name: 'Mostrar senha' }))).toBe(true);

    fireEvent(button, 'blur');
    expect(hasFocusRing(screen.getByRole('button', { name: 'Mostrar senha' }))).toBe(false);
  });
});
