import { render, screen } from '@testing-library/react-native';

import { OrderTotalsCard } from './order-totals-card';

describe('OrderTotalsCard', () => {
  it('should show the values received without adding them up', () => {
    render(
      <OrderTotalsCard subtotalServicos={300} subtotalPecas={200} desconto={50} valorTotal={449} />,
    );

    expect(screen.getByLabelText(/^Serviços: R\$\s300,00$/)).toBeTruthy();
    expect(screen.getByLabelText(/^Peças: R\$\s200,00$/)).toBeTruthy();
    expect(screen.getByLabelText(/^Desconto: − R\$\s50,00$/)).toBeTruthy();
    expect(screen.getByLabelText(/^Total: R\$\s449,00$/)).toBeTruthy();
  });
});
