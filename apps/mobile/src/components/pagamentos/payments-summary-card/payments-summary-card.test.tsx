import { render, screen } from '@testing-library/react-native';

import { PaymentsSummaryCard } from './payments-summary-card';

describe('PaymentsSummaryCard', () => {
  it('should show both totals in reais and speak them as one element', () => {
    render(
      <PaymentsSummaryCard
        resumo={{ totalAReceber: 4870.5, totalEmAtraso: 1250, quantidadeEmAberto: 3 }}
      />,
    );

    expect(screen.getByText('R$ 4.870,50')).toBeTruthy();
    expect(screen.getByText('R$ 1.250,00')).toBeTruthy();
    expect(screen.getByText('O valor em atraso já está incluído no total.')).toBeTruthy();
    expect(
      screen.getByLabelText(
        'Total a receber, R$ 4.870,50. Em atraso, R$ 1.250,00, já incluído no total.',
      ),
    ).toBeTruthy();
  });
});
