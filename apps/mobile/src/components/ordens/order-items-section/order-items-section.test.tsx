import { render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Text } from 'react-native';

import { OrderItemsSection } from './order-items-section';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('react-native/Libraries/ReactNative/RendererProxy', () => ({
  ...jest.requireActual('react-native/Libraries/ReactNative/RendererProxy'),
  findNodeHandle: jest.fn((ref: unknown) => (ref ? 42 : null)),
}));

describe('OrderItemsSection', () => {
  it('should show the empty message when there is no item', () => {
    render(
      <OrderItemsSection title="Peças" emptyMessage="Nenhuma peça.">
        {[]}
      </OrderItemsSection>,
    );

    expect(screen.getByRole('header', { name: 'Peças' })).toBeTruthy();
    expect(screen.getByLabelText('Nenhuma peça.')).toBeTruthy();
  });

  it('should move the screen reader focus to the title when an item leaves', () => {
    const focar = jest.spyOn(AccessibilityInfo, 'setAccessibilityFocus');
    const secao = (itens: readonly string[]) => (
      <OrderItemsSection title="Peças" emptyMessage="Nenhuma peça.">
        {itens.map((item) => (
          <Text key={item}>{item}</Text>
        ))}
      </OrderItemsSection>
    );
    const tela = render(secao(['A']));
    tela.rerender(secao(['A', 'B']));
    expect(focar).not.toHaveBeenCalled();

    tela.rerender(secao(['A']));

    expect(focar).toHaveBeenCalledWith(42);
  });

  it('should show the items, the note and the action instead of the empty message', () => {
    render(
      <OrderItemsSection
        title="Serviços"
        note="Valores congelados."
        emptyMessage="Nenhum serviço."
        action={<Text>Adicionar</Text>}
      >
        {[<Text key="1">Alinhamento</Text>]}
      </OrderItemsSection>,
    );

    expect(screen.getByText('Alinhamento')).toBeTruthy();
    expect(screen.getByText('Valores congelados.')).toBeTruthy();
    expect(screen.getByText('Adicionar')).toBeTruthy();
    expect(screen.queryByText('Nenhum serviço.')).toBeNull();
  });
});
