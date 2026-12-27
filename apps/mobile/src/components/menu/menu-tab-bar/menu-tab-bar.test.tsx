import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Platform, StyleSheet } from 'react-native';
import type { ViewStyle } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import type { TestStyle } from '@/test-utils/flat-style';

import { MenuTabBar } from './menu-tab-bar';
import type { MenuTabBarProps } from './menu-tab-bar';

const METRICAS_DE_TESTE = {
  frame: { x: 0, y: 0, width: 375, height: 812 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

function renderMenuTabBar(props: MenuTabBarProps = {}): ReturnType<typeof render> {
  return render(
    <SafeAreaProvider initialMetrics={METRICAS_DE_TESTE}>
      <MenuTabBar {...props} />
    </SafeAreaProvider>,
  );
}

const ROTULOS = [
  'Início',
  'Ordens',
  'Clientes',
  'Catálogo',
  'Financeiro, indisponível nesta versão',
];

// O Jest do React Native parte de 750 de largura e fonte 200%: cada caso fixa a janela.
const mockWindowDimensions = jest.fn();
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => mockWindowDimensions() as unknown,
}));

function mockWindow(width: number, fontScale: number): void {
  mockWindowDimensions.mockReturnValue({ width, height: 812, scale: 2, fontScale });
}

function barStyle(): ViewStyle {
  return StyleSheet.flatten(screen.getByTestId('menu-tab-bar').props.style as TestStyle);
}

describe('MenuTabBar', () => {
  beforeEach(() => {
    mockWindow(360, 1);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    ['ios', 'tabbar'],
    ['android', 'tablist'],
  ] as const)('should give the container the %s tab role when running on it', (os, role) => {
    jest.replaceProperty(Platform, 'OS', os);
    renderMenuTabBar();

    const bar = screen.getByTestId('menu-tab-bar');

    expect(bar.props.accessibilityRole).toBe(role);
    expect(bar.props.accessible).toBeUndefined();
    expect(bar.props.collapsable).toBe(false);
  });

  it('should show exactly the five Figma items and no Perfil item (D-05)', () => {
    renderMenuTabBar();

    expect(screen.getAllByRole('tab')).toHaveLength(5);
    expect(screen.queryByText('Perfil')).toBeNull();
  });

  it('should list the items in the order Início, Ordens, Clientes, Catálogo, Financeiro', () => {
    renderMenuTabBar();

    const nomes = screen.getAllByRole('tab').map((tab) => tab.props.accessibilityLabel as string);

    expect(nomes).toEqual(ROTULOS);
  });

  it('should use the short Figma labels "Ordens" and "Clientes"', () => {
    renderMenuTabBar();

    expect(screen.getByText('Ordens')).toBeTruthy();
    expect(screen.getByText('Clientes')).toBeTruthy();
    expect(screen.queryByText('Ordens de Serviço')).toBeNull();
    expect(screen.queryByText('Clientes e Veículos')).toBeNull();
  });

  it('should enable every module except Financeiro', () => {
    renderMenuTabBar();

    const habilitados = ['Início', 'Ordens', 'Clientes', 'Catálogo'];
    for (const rotulo of habilitados) {
      expect(screen.getByRole('tab', { name: rotulo }).props.accessibilityState).toMatchObject({
        disabled: false,
      });
    }
    for (const rotulo of ROTULOS.filter((nome) => !habilitados.includes(nome))) {
      const item = screen.getByRole('tab', { name: rotulo });
      expect(item.props.accessibilityState).toMatchObject({ selected: false, disabled: true });
    }
  });

  it('should select no item when the route belongs to no tab', () => {
    renderMenuTabBar({ selectedKey: null });

    expect(screen.queryByRole('tab', { selected: true })).toBeNull();
  });

  it.each([
    ['inicio', 'Início'],
    ['ordens', 'Ordens'],
    ['clientes', 'Clientes'],
    ['catalogo', 'Catálogo'],
  ] as const)('should mark only %s as selected when it is the current tab', (key, name) => {
    renderMenuTabBar({ selectedKey: key });

    expect(screen.getAllByRole('tab', { selected: true })).toHaveLength(1);
    expect(screen.getByRole('tab', { selected: true, name })).toBeTruthy();
  });

  it('should call onSelect with inicio when Início is pressed', () => {
    const onSelect = jest.fn();
    renderMenuTabBar({ onSelect });

    fireEvent.press(screen.getByRole('tab', { name: 'Início' }));

    expect(onSelect).toHaveBeenCalledWith('inicio');
  });

  it('should never mark a disabled tab as selected', () => {
    renderMenuTabBar({ selectedKey: 'financeiro' });

    expect(screen.queryByRole('tab', { selected: true })).toBeNull();
  });

  it('should call onSelect with clientes when Clientes is pressed', () => {
    const onSelect = jest.fn();
    renderMenuTabBar({ onSelect });

    fireEvent.press(screen.getByRole('tab', { name: 'Clientes' }));

    expect(onSelect).toHaveBeenCalledWith('clientes');
  });

  it('should call onSelect with catalogo when Catálogo is pressed', () => {
    const onSelect = jest.fn();
    renderMenuTabBar({ onSelect });

    fireEvent.press(screen.getByRole('tab', { name: 'Catálogo' }));

    expect(onSelect).toHaveBeenCalledWith('catalogo');
  });

  it('should call onSelect with ordens when Ordens is pressed', () => {
    const onSelect = jest.fn();
    renderMenuTabBar({ onSelect });

    fireEvent.press(screen.getByRole('tab', { name: 'Ordens' }));

    expect(onSelect).toHaveBeenCalledWith('ordens');
  });

  it('should not call onSelect when a disabled item is pressed', () => {
    const onSelect = jest.fn();
    renderMenuTabBar({ onSelect });

    fireEvent.press(screen.getByRole('tab', { name: 'Financeiro, indisponível nesta versão' }));

    expect(onSelect).not.toHaveBeenCalled();
  });

  it('should keep one row of at least 62 at 360 wide with the default font (277:5053)', () => {
    mockWindow(360, 1);
    renderMenuTabBar();

    expect(barStyle()).toMatchObject({ minHeight: 62 });
    expect(barStyle().height).toBeUndefined();
    expect(barStyle().flexWrap).toBeUndefined();
  });

  it('should keep one row at 320 wide with the default font', () => {
    mockWindow(320, 1);
    renderMenuTabBar();

    expect(barStyle().flexWrap).toBeUndefined();
  });

  // O Jest não mede texto: o que dá para provar aqui é que o rótulo é recriado.
  it('should remount the labels when the font scale changes with the app open', () => {
    const tree = (
      <SafeAreaProvider initialMetrics={METRICAS_DE_TESTE}>
        <MenuTabBar />
      </SafeAreaProvider>
    );
    const { rerender } = render(tree);
    const before = screen.getByText('Início');

    mockWindow(360, 2);
    rerender(
      <SafeAreaProvider initialMetrics={METRICAS_DE_TESTE}>
        <MenuTabBar />
      </SafeAreaProvider>,
    );

    expect(screen.getByText('Início')).not.toBe(before);
  });

  it('should keep the labels mounted when only the selection changes', () => {
    const tree = (selectedKey: 'inicio' | 'ordens'): ReactElement => (
      <SafeAreaProvider initialMetrics={METRICAS_DE_TESTE}>
        <MenuTabBar selectedKey={selectedKey} />
      </SafeAreaProvider>
    );
    const { rerender } = render(tree('inicio'));
    const before = screen.getByText('Início');

    rerender(tree('ordens'));

    expect(screen.getByText('Início')).toBe(before);
  });

  it('should wrap into two rows without truncating at 320 wide with 200% font', () => {
    mockWindow(320, 2);
    renderMenuTabBar();

    expect(barStyle()).toMatchObject({ flexWrap: 'wrap', minHeight: 62 });
    for (const label of ['Início', 'Ordens', 'Clientes', 'Catálogo', 'Financeiro']) {
      expect(screen.getByText(label).props.numberOfLines).toBeUndefined();
      expect(screen.getByText(label).props.allowFontScaling).not.toBe(false);
    }
  });
});
