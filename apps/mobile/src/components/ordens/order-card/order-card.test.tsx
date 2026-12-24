import { fireEvent, render, screen } from '@testing-library/react-native';

import type { OrdemResumo } from '@/services/orders-types';

import { OrderCard } from './order-card';

const ORDEM: OrdemResumo = {
  id: 210,
  status: 'CANCELADA',
  previsaoEntrega: '2026-11-11',
  valorTotal: 1234.5,
  cliente: { id: 1, nome: 'Cliente Ficticio' },
  veiculo: { id: 2, placa: 'ABC1D23', modelo: 'Gol' },
};

describe('OrderCard', () => {
  it('should show number, status text, client, vehicle, date and total in pt-BR', () => {
    render(<OrderCard ordem={ORDEM} onAbrir={jest.fn()} />);

    expect(screen.getByText('OS #0210')).toBeTruthy();
    expect(screen.getByText('CANCELADA')).toBeTruthy();
    expect(screen.getByText('Cliente Ficticio')).toBeTruthy();
    expect(screen.getByText('ABC1D23 Gol · 11/11/2026')).toBeTruthy();
    expect(screen.getByText(/^R\$\s1\.234,50$/)).toBeTruthy();
  });

  it('should be read as one block with the status as text when focused', () => {
    render(<OrderCard ordem={ORDEM} onAbrir={jest.fn()} />);

    expect(
      screen.getByLabelText(/^OS 0210, CANCELADA, cliente Cliente Ficticio, veículo Gol placa/),
    ).toBeTruthy();
  });

  it('should ask to open the order when the card is pressed', () => {
    const onAbrir = jest.fn();
    render(<OrderCard ordem={ORDEM} onAbrir={onAbrir} />);

    fireEvent.press(screen.getByRole('button'));

    expect(onAbrir).toHaveBeenCalledWith(210);
  });

  it('should say there is no expected date when the API sends null', () => {
    render(<OrderCard ordem={{ ...ORDEM, previsaoEntrega: null }} onAbrir={jest.fn()} />);

    expect(screen.getByText('ABC1D23 Gol · Sem previsão')).toBeTruthy();
  });
});
