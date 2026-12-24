import { fireEvent, render, screen } from '@testing-library/react-native';
import { FlatList } from 'react-native';

import type { OrdemResumo } from '@/services/orders-types';

import { OrderList, type OrderListProps } from './order-list';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const ORDEM: OrdemResumo = {
  id: 1,
  status: 'ABERTA',
  previsaoEntrega: null,
  valorTotal: 0,
  cliente: { id: 1, nome: 'Cliente Ficticio' },
  veiculo: { id: 2, placa: 'ABC1D23', modelo: 'Gol' },
};

function renderLista(props: Partial<OrderListProps> = {}): void {
  render(
    <OrderList
      ordens={[ORDEM]}
      atualizando={false}
      falhaAoAtualizar={false}
      carregandoMais={false}
      falhaAoCarregarMais={false}
      onAtualizar={jest.fn()}
      onCarregarMais={jest.fn()}
      onNova={jest.fn()}
      onAbrir={jest.fn()}
      {...props}
    />,
  );
}

describe('OrderList', () => {
  it('should ask for the next page when the end of the list is reached', () => {
    const onCarregarMais = jest.fn();
    renderLista({ onCarregarMais });

    fireEvent(screen.UNSAFE_getByType(FlatList), 'endReached');

    expect(onCarregarMais).toHaveBeenCalledTimes(1);
  });

  it('should retry only by button when loading more has failed', () => {
    const onCarregarMais = jest.fn();
    renderLista({ falhaAoCarregarMais: true, onCarregarMais });

    expect(screen.UNSAFE_getByType(FlatList).props.onEndReached).toBeUndefined();
    fireEvent.press(screen.getByRole('button', { name: 'Carregar mais' }));

    expect(onCarregarMais).toHaveBeenCalledTimes(1);
  });

  it('should open a new order when the bottom button is pressed', () => {
    const onNova = jest.fn();
    renderLista({ onNova });

    fireEvent.press(screen.getByRole('button', { name: 'Nova OS' }));

    expect(onNova).toHaveBeenCalled();
  });
});
