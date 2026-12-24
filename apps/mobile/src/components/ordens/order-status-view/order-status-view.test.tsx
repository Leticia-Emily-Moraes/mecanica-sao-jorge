import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { OrderStatusView, type OrderStatusViewProps } from './order-status-view';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('OrderStatusView', () => {
  const onSair = jest.fn();
  const onVoltarAsOpcoes = jest.fn();

  beforeEach(() => jest.clearAllMocks());

  const montar = (props: Partial<OrderStatusViewProps> = {}): void => {
    renderWithSafeArea(
      <OrderStatusView
        ordemId={207}
        status="EM_ANDAMENTO"
        opcoes={['FINALIZADA', 'CANCELADA']}
        escolha="CANCELADA"
        cancelando={false}
        salvando={false}
        erro={null}
        falhaAoAtualizar={false}
        onEscolher={jest.fn()}
        onConfirmar={jest.fn()}
        onVoltarAsOpcoes={onVoltarAsOpcoes}
        onSair={onSair}
        {...props}
      />,
    );
  };

  it('should lock every way out and announce busy while saving', () => {
    montar({ salvando: true, cancelando: true });

    expect(screen.getByRole('button', { name: 'Confirmar' }).props.accessibilityState).toEqual({
      disabled: true,
      busy: true,
    });
    expect(screen.getByText('Cancelando OS…')).toBeTruthy();
    screen.getAllByRole('button', { name: 'Voltar' }).forEach((botao) => fireEvent.press(botao));
    expect(onSair).not.toHaveBeenCalled();
    expect(onVoltarAsOpcoes).not.toHaveBeenCalled();
  });

  it('should show the API text for a refusal that is not about the transition', () => {
    montar({ erro: { tipo: 'recusada', codigo: 'OUTRO', mensagem: 'Motivo vindo da API' } });

    expect(screen.getByText('Motivo vindo da API')).toBeTruthy();
  });

  it('should warn when the screen may be out of date', () => {
    montar({ falhaAoAtualizar: true });

    expect(screen.getByText(/^Não foi possível atualizar\./)).toBeTruthy();
  });
});
