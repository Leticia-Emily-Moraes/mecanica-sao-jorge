import { render, screen } from '@testing-library/react-native';

import type { OrdemDetalhe } from '@/services/order-detail-types';

import { OrderSummaryCard } from './order-summary-card';

const ORDEM: OrdemDetalhe = {
  id: 207,
  status: 'ABERTA',
  dataAbertura: '2026-12-21T01:00:00Z',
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

describe('OrderSummaryCard', () => {
  it('should show the opening day in the workshop time zone', () => {
    render(<OrderSummaryCard ordem={ORDEM} />);

    expect(screen.getByLabelText('Aberta em: 20/12/2026')).toBeTruthy();
  });

  it('should say there is no expected date when the API sends null', () => {
    render(<OrderSummaryCard ordem={ORDEM} />);

    expect(screen.getByLabelText('Previsão: Sem previsão')).toBeTruthy();
  });
});
