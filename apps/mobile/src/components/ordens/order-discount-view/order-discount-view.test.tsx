import { fireEvent, screen } from '@testing-library/react-native';

import type { OrdemDetalhe } from '@/services/order-detail-types';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { OrderDiscountView, type OrderDiscountViewProps } from './order-discount-view';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const ORDEM: OrdemDetalhe = {
  id: 207,
  status: 'EM_ANDAMENTO',
  dataAbertura: '2026-12-20T13:00:00Z',
  previsaoEntrega: null,
  descricaoProblema: 'Ruido ficticio',
  cliente: { id: 1, nome: 'Cliente Ficticio' },
  veiculo: { id: 2, placa: 'ABC1D23', marca: 'VW', modelo: 'Gol' },
  itensServico: [],
  itensPecas: [],
  subtotalServicos: 300,
  subtotalPecas: 185,
  desconto: 30,
  valorTotal: 455,
};

describe('OrderDiscountView', () => {
  const onSalvar = jest.fn();

  function renderizar(parte: Partial<OrderDiscountViewProps> = {}): void {
    renderWithSafeArea(
      <OrderDiscountView
        ordem={ORDEM}
        texto="30,00"
        erro={null}
        salvando={false}
        onAlterar={jest.fn()}
        onSalvar={onSalvar}
        onSair={jest.fn()}
        {...parte}
      />,
    );
  }

  it('should show the API totals and the maximum when there is no error', () => {
    renderizar();

    expect(screen.getByText(/^R\$\s455,00$/)).toBeTruthy();
    expect(screen.getByText(/soma de serviços e peças \(R\$\s485,00\)/)).toBeTruthy();
  });

  it('should show the limit next to the field when the value is above it', () => {
    renderizar({ texto: '600', erro: 'acimaDoMaximo' });

    expect(screen.getByText(/^O desconto não pode ser maior que R\$\s485,00\.$/)).toBeTruthy();
    expect(screen.getByText(/^Corrija o desconto/)).toBeTruthy();
  });

  it('should offer to try again when saving fails', () => {
    renderizar({ erro: 'falha' });

    fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(onSalvar).toHaveBeenCalledTimes(1);
  });

  it('should disable cancel while saving', () => {
    renderizar({ salvando: true });

    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
  });
});
