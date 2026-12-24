import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import type { OrdemDetalhe } from '@/services/order-detail-types';

import { OrderDetailView } from './order-detail-view';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const ORDEM: OrdemDetalhe = {
  id: 207,
  status: 'ABERTA',
  dataAbertura: '2026-12-20T13:00:00Z',
  previsaoEntrega: null,
  descricaoProblema: 'Ruido ficticio',
  cliente: { id: 1, nome: 'Cliente Ficticio' },
  veiculo: { id: 2, placa: 'ABC1D23', marca: 'VW', modelo: 'Gol' },
  itensServico: [],
  itensPecas: [],
  subtotalServicos: 0,
  subtotalPecas: 0,
  desconto: 0,
  valorTotal: 0,
};

describe('OrderDetailView', () => {
  it('should warn that the data may be outdated when reloading failed', () => {
    render(<OrderDetailView ordem={ORDEM} falhaAoAtualizar />);

    expect(screen.getByText(/^Não foi possível atualizar/)).toBeTruthy();
  });

  it('should show no notice when the order is open and up to date', () => {
    render(<OrderDetailView ordem={ORDEM} falhaAoAtualizar={false} />);

    // Só o aviso fixo da seção "Parcelas".
    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(screen.getByRole('header', { name: 'Parcelas' })).toBeTruthy();
  });

  it('should place the section actions only when the order accepts item changes', () => {
    const view = (status: OrdemDetalhe['status']) => (
      <OrderDetailView
        ordem={{ ...ORDEM, status }}
        falhaAoAtualizar={false}
        acaoDeServicos={<Text>Incluir serviço</Text>}
        acaoDePecas={<Text>Incluir peça</Text>}
      />
    );
    const tela = render(view('ABERTA'));
    expect(screen.getByText('Incluir serviço')).toBeTruthy();
    expect(screen.getByText('Incluir peça')).toBeTruthy();

    tela.rerender(view('FINALIZADA'));

    expect(screen.queryByText(/^Incluir/)).toBeNull();
  });

  it('should hand the removed item with the frozen unit value', () => {
    const onRemover = jest.fn();
    render(
      <OrderDetailView
        ordem={{
          ...ORDEM,
          itensPecas: [
            {
              id: 21,
              pecaId: 4,
              nome: 'Filtro',
              codigo: 'F-1',
              valorUnitarioCobrado: 25,
              quantidade: 2,
              subtotal: 50,
            },
          ],
        }}
        falhaAoAtualizar={false}
        onRemover={onRemover}
      />,
    );

    fireEvent.press(screen.getByRole('button', { name: 'Remover Filtro' }));

    expect(onRemover).toHaveBeenCalledWith({
      tipo: 'peca',
      id: 21,
      nome: 'Filtro',
      quantidade: 2,
      valor: 25,
      subtotal: 50,
    });
  });

  it('should say the order is cancelled when the status is CANCELADA', () => {
    render(<OrderDetailView ordem={{ ...ORDEM, status: 'CANCELADA' }} falhaAoAtualizar={false} />);

    expect(screen.getAllByRole('alert')).toHaveLength(2);
    expect(screen.getByText(/^OS cancelada não tem parcelas/)).toBeTruthy();
  });
});
