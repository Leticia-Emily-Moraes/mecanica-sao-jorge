import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import type { ParcelaEmAberto } from '@/services/parcelas-types';
import type { TestStyle } from '@/test-utils/flat-style';
import { parcelaDaApi } from '@/test-utils/fake-parcelas';
import { color } from '@/theme/tokens';

import { InstallmentRow } from './installment-row';

function renderLinha(parcial: Partial<ParcelaEmAberto> = {}): void {
  render(<InstallmentRow parcela={parcelaDaApi(27, parcial)} first last />);
}

function corDe(texto: string): unknown {
  return StyleSheet.flatten(screen.getByText(texto).props.style as TestStyle).color;
}

describe('InstallmentRow', () => {
  it('should show client, order, due day, balance and status', () => {
    renderLinha({ clienteNome: 'Marina Exemplo' });

    expect(screen.getByText('Marina Exemplo')).toBeTruthy();
    expect(screen.getByText('OS #0127 · vence 05/11/2026')).toBeTruthy();
    expect(screen.getByText('R$ 350,00')).toBeTruthy();
    expect(screen.getByText('Pendente')).toBeTruthy();
  });

  it('should show the installment number only when there is more than one', () => {
    renderLinha({ numeroParcela: 2, totalParcelas: 2 });

    expect(screen.getByText('OS #0127 · 2/2 · vence 05/11/2026')).toBeTruthy();
  });

  it('should read the whole row as one sentence, without being a button', () => {
    renderLinha({
      clienteNome: 'Marina Exemplo',
      numeroParcela: 2,
      totalParcelas: 3,
      status: 'ATRASADO',
    });

    const linha = screen.getByLabelText(
      'Marina Exemplo, ordem de serviço 0127, parcela 2 de 3, vence em 5 de novembro de 2026, ' +
        'R$ 350,00, Atrasada.',
    );
    expect(linha.props.accessible).toBe(true);
    expect(linha.props.onPress).toBeUndefined();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it.each([
    ['ATRASADO', 'Atrasada', color.text.overdue, color.text.overdue],
    ['PARCIAL', 'Parcial', color.text.partial, color.text.primary],
    ['PENDENTE', 'Pendente', color.text.secondary, color.text.primary],
  ] as const)(
    'should name the status %s in text besides color',
    (status, texto, corDoStatus, corDoSaldo) => {
      renderLinha({ status });

      expect(corDe(texto)).toBe(corDoStatus);
      expect(corDe('R$ 350,00')).toBe(corDoSaldo);
    },
  );
});
