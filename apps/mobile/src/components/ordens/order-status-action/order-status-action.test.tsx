import { fireEvent, render, screen } from '@testing-library/react-native';

import { OrderStatusAction } from './order-status-action';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('OrderStatusAction', () => {
  const onAlterar = jest.fn();
  const onTentarDeNovo = jest.fn();

  beforeEach(() => jest.clearAllMocks());

  const montar = (situacao: 'carregando' | 'disponivel' | 'semOpcoes' | 'erro'): void => {
    render(
      <OrderStatusAction
        situacao={situacao}
        onAlterar={onAlterar}
        onTentarDeNovo={onTentarDeNovo}
      />,
    );
  };

  it('should offer the status change when there is a next status', () => {
    montar('disponivel');

    fireEvent.press(screen.getByRole('button', { name: 'Alterar status' }));

    expect(onAlterar).toHaveBeenCalled();
  });

  it.each(['carregando', 'semOpcoes'] as const)('should render nothing when %s', (situacao) => {
    montar(situacao);

    expect(screen.toJSON()).toBeNull();
  });

  it('should say the options failed and let the person retry', () => {
    montar('erro');

    fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(screen.getByText('Não foi possível carregar as opções de status.')).toBeTruthy();
    expect(onTentarDeNovo).toHaveBeenCalled();
  });
});
