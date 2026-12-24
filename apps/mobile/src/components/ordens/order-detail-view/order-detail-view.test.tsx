import { render, screen } from '@testing-library/react-native';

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

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('should say the order is cancelled when the status is CANCELADA', () => {
    render(<OrderDetailView ordem={{ ...ORDEM, status: 'CANCELADA' }} falhaAoAtualizar={false} />);

    expect(screen.getByRole('alert')).toBeTruthy();
  });
});
