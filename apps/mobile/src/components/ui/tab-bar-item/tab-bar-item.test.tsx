import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { Path, Svg } from 'react-native-svg';

import { findAncestorStyle } from '@/test-utils/find-ancestor-with-style';
import type { TestStyle } from '@/test-utils/flat-style';
import { hasFocusRing } from '@/test-utils/has-focus-ring';
import { color, fontFamily } from '@/theme/tokens';

import { TabBarItem } from './tab-bar-item';

describe('TabBarItem', () => {
  it('should expose the tab role with the accessible label and the selected state', () => {
    render(<TabBarItem icon="ordens" label="Ordens" accessibilityLabel="Ordens" selected />);

    const tab = screen.getByRole('tab', { name: 'Ordens' });

    expect(tab.props.accessibilityState).toMatchObject({ selected: true, disabled: false });
    expect(screen.getByText('Ordens')).toBeTruthy();
  });

  it('should report disabled and not call onPress when unavailable', () => {
    const onPress = jest.fn();
    render(
      <TabBarItem
        icon="catalogo"
        label="Catálogo"
        accessibilityLabel="Catálogo, indisponível nesta versão"
        selected={false}
        unavailable
        onPress={onPress}
      />,
    );

    const tab = screen.getByRole('tab', { name: 'Catálogo, indisponível nesta versão' });
    fireEvent.press(tab);

    expect(tab.props.accessibilityState).toMatchObject({ selected: false, disabled: true });
    expect(onPress).not.toHaveBeenCalled();
  });

  it('should call onPress when available and pressed', () => {
    const onPress = jest.fn();
    render(
      <TabBarItem
        icon="clientes"
        label="Clientes"
        accessibilityLabel="Clientes"
        selected={false}
        onPress={onPress}
      />,
    );

    fireEvent.press(screen.getByRole('tab', { name: 'Clientes' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('should draw the 11 label in Medium when idle, in the muted Tide tone', () => {
    render(
      <TabBarItem
        icon="clientes"
        label="Clientes"
        accessibilityLabel="Clientes"
        selected={false}
      />,
    );

    expect(StyleSheet.flatten(screen.getByText('Clientes').props.style as TestStyle)).toMatchObject(
      {
        fontFamily: fontFamily.bodyMedium,
        fontSize: 11,
        color: color.text.onBrandMuted,
      },
    );
  });

  it('should draw the selected label in SemiBold with the selected tone, not only a color change', () => {
    render(<TabBarItem icon="clientes" label="Clientes" accessibilityLabel="Clientes" selected />);

    expect(StyleSheet.flatten(screen.getByText('Clientes').props.style as TestStyle)).toMatchObject(
      {
        fontFamily: fontFamily.bodySemiBold,
        fontSize: 11,
        color: color.text.onBrand,
      },
    );
  });

  it('should draw the 40 x 22 highlight behind the icon only when selected (277:5055)', () => {
    const hasHighlight = (): boolean =>
      JSON.stringify(screen.toJSON()).includes(color.surface.onBrandControl);
    const item = (selected: boolean) => (
      <TabBarItem icon="inicio" label="Início" accessibilityLabel="Início" selected={selected} />
    );
    const { rerender } = render(item(true));

    expect(hasHighlight()).toBe(true);
    expect(findAncestorStyle(screen.UNSAFE_getByType(Svg), 'width')).toMatchObject({
      width: 40,
      height: 22,
      borderRadius: 10,
    });

    rerender(item(false));
    expect(hasHighlight()).toBe(false);
  });

  it('should not truncate the label with ellipsis at large font sizes', () => {
    render(
      <TabBarItem
        icon="financeiro"
        label="Financeiro"
        accessibilityLabel="Financeiro"
        selected={false}
      />,
    );

    expect(screen.getByText('Financeiro').props.numberOfLines).toBeUndefined();
  });

  it('should drop the flex shorthand when wrapped, so the cell measures its own label', () => {
    const item = (wrapped: boolean) => (
      <TabBarItem
        icon="financeiro"
        label="Financeiro"
        accessibilityLabel="Financeiro"
        selected={false}
        wrapped={wrapped}
      />
    );
    const cell = () => findAncestorStyle(screen.getByRole('tab'), 'minHeight');
    const { rerender } = render(item(false));

    expect(cell()).toMatchObject({ flex: 1 });

    rerender(item(true));

    expect(cell()).toMatchObject({ flexGrow: 1, minWidth: 64 });
    expect(cell()?.flex).toBeUndefined();
  });

  it('should keep the highlight 4 away from the top only when wrapped in two rows', () => {
    const item = (wrapped: boolean) => (
      <TabBarItem
        icon="inicio"
        label="Início"
        accessibilityLabel="Início"
        selected
        wrapped={wrapped}
      />
    );
    const cell = () => findAncestorStyle(screen.getByRole('tab'), 'minHeight');
    const { rerender } = render(item(true));

    expect(cell()).toMatchObject({ paddingVertical: 4 });

    rerender(item(false));

    expect(cell()?.paddingVertical).toBeUndefined();
  });

  it('should draw the white ring of 2 px with a 2 px gap only while focused (T1)', () => {
    render(<TabBarItem icon="clientes" label="Clientes" accessibilityLabel="Clientes" selected />);
    const ring = (): boolean =>
      hasFocusRing(screen.getByRole('tab', { name: 'Clientes' }), color.focus.ringOnBrand);

    expect(ring()).toBe(false);

    fireEvent(screen.getByRole('tab', { name: 'Clientes' }), 'focus');
    expect(ring()).toBe(true);

    fireEvent(screen.getByRole('tab', { name: 'Clientes' }), 'blur');
    expect(ring()).toBe(false);
  });

  it('should not use the petro ring, which disappears over the petro bar', () => {
    render(<TabBarItem icon="clientes" label="Clientes" accessibilityLabel="Clientes" selected />);

    fireEvent(screen.getByRole('tab', { name: 'Clientes' }), 'focus');

    expect(hasFocusRing(screen.getByRole('tab', { name: 'Clientes' }))).toBe(false);
  });

  it('should reserve only the 2 px ring, rounded at radius 10, so 320 fits "Financeiro"', () => {
    render(<TabBarItem icon="clientes" label="Clientes" accessibilityLabel="Clientes" selected />);
    const tab = screen.getByRole('tab', { name: 'Clientes' });

    expect(findAncestorStyle(tab, 'borderWidth')).toMatchObject({
      borderWidth: 2,
      borderRadius: 10,
      padding: 0,
    });
    expect(findAncestorStyle(tab, 'minHeight')).toMatchObject({ minHeight: 62 });
  });

  it('should draw the selected item in white and announce it as selected (277:5058)', () => {
    render(<TabBarItem icon="clientes" label="Clientes" accessibilityLabel="Clientes" selected />);

    expect(StyleSheet.flatten(screen.getByText('Clientes').props.style as TestStyle).color).toBe(
      '#FFFFFF',
    );
    expect(screen.getByRole('tab', { name: 'Clientes' }).props.accessibilityState).toMatchObject({
      selected: true,
    });
  });

  it('should draw a 22 icon in the same tone as the label, 4 above it (V-T03, V-T05)', () => {
    render(<TabBarItem icon="clientes" label="Clientes" accessibilityLabel="Clientes" selected />);

    expect(screen.UNSAFE_getByType(Svg).props).toMatchObject({ width: 22, height: 22 });
    expect(screen.UNSAFE_getAllByType(Path)[0].props.stroke).toBe('#FFFFFF');
    expect(findAncestorStyle(screen.getByText('Clientes'), 'gap')).toMatchObject({ gap: 4 });
  });

  it('should dim an unavailable item to 50 percent, label and icon (T2)', () => {
    render(
      <TabBarItem
        icon="catalogo"
        label="Catálogo"
        accessibilityLabel="Catálogo, indisponível nesta versão"
        selected={false}
        unavailable
      />,
    );

    expect(StyleSheet.flatten(screen.getByText('Catálogo').props.style as TestStyle).opacity).toBe(
      0.5,
    );
    expect(screen.UNSAFE_getByType(Svg).props.opacity).toBe(0.5);
  });
});
