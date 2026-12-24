import { fireEvent, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { OrderFormLayout } from './order-form-layout';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('OrderFormLayout', () => {
  it('should show title, content and footer, and go back from the header', () => {
    const onBack = jest.fn();

    renderWithSafeArea(
      <OrderFormLayout title="Alterar status" onBack={onBack} footer={<Text>ações</Text>}>
        <Text>conteúdo</Text>
      </OrderFormLayout>,
    );
    fireEvent.press(screen.getByRole('button', { name: 'Voltar' }));

    expect(screen.getByRole('header', { name: 'Alterar status' })).toBeTruthy();
    expect(screen.getByText('conteúdo')).toBeTruthy();
    expect(screen.getByText('ações')).toBeTruthy();
    expect(onBack).toHaveBeenCalled();
  });
});
