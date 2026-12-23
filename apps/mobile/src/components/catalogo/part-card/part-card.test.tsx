import { fireEvent, render, screen } from '@testing-library/react-native';

import type { PecaResumo } from '@/services/parts-types';

import { PartCard } from './part-card';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const PECA: PecaResumo = {
  id: 7,
  nome: 'Pastilha de freio',
  codigo: 'PF-2045',
  precoVenda: 120,
  quantidadeEstoque: 3,
  estoqueMinimo: 5,
  estoqueBaixo: true,
};

describe('PartCard', () => {
  it('should show the low stock text when the API flags the part', () => {
    render(<PartCard peca={PECA} onMovimentar={jest.fn()} />);

    expect(screen.getByText('Estoque baixo')).toBeTruthy();
    expect(screen.getByLabelText(/^Pastilha de freio, Estoque baixo, Código PF-2045/)).toBeTruthy();
  });

  it('should not show the alert when the API does not flag the part', () => {
    render(<PartCard peca={{ ...PECA, estoqueBaixo: false }} onMovimentar={jest.fn()} />);

    expect(screen.queryByText('Estoque baixo')).toBeNull();
  });

  it('should open the movement of the part when the action is pressed', () => {
    const onMovimentar = jest.fn();
    render(<PartCard peca={PECA} onMovimentar={onMovimentar} />);

    fireEvent.press(
      screen.getByRole('button', { name: 'Movimentar estoque, Pastilha de freio' }),
    );

    expect(onMovimentar).toHaveBeenCalledWith(PECA);
  });
});
