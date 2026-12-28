import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import type { PendingPayments } from '@/hooks/use-pending-payments';
import { parcelaDaApi } from '@/test-utils/fake-parcelas';

import { PaymentsSection } from './payments-section';

const resumo = { totalAReceber: 350, totalEmAtraso: 0, quantidadeEmAberto: 1 };

function pagamentos(parcial: Partial<PendingPayments> = {}): PendingPayments {
  return {
    lista: {
      tipo: 'sucesso',
      itens: [parcelaDaApi(1)],
      total: 1,
      temMais: false,
      atualizando: false,
      carregandoMais: false,
      falhaAoCarregarMais: false,
      falhaAoAtualizar: false,
    },
    resumo: { tipo: 'sucesso', dados: resumo, atualizando: false },
    primeiraCarga: false,
    atualizando: false,
    falhaAoAtualizar: false,
    carregarMais: jest.fn(),
    atualizar: jest.fn(),
    tentarLista: jest.fn(),
    tentarResumo: jest.fn(),
    ...parcial,
  };
}

describe('PaymentsSection', () => {
  beforeEach(() => {
    jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should show loading and no count when the first response has not arrived', () => {
    render(<PaymentsSection pagamentos={pagamentos({ primeiraCarga: true })} />);

    expect(screen.getAllByTestId('payments-skeleton').length).toBeGreaterThan(0);
    expect(screen.queryByText('1 parcela')).toBeNull();
  });

  it('should show the empty state when there is nothing to receive', () => {
    render(<PaymentsSection pagamentos={pagamentos({ lista: { tipo: 'vazio' } })} />);

    expect(screen.getByText('Não há valores pendentes')).toBeTruthy();
  });

  it('should show the count and the totals on success', () => {
    render(<PaymentsSection pagamentos={pagamentos()} />);

    expect(screen.getByText('1 parcela')).toBeTruthy();
    expect(screen.getByText('O valor em atraso já está incluído no total.')).toBeTruthy();
  });

  it('should retry both calls when the list and the totals fail', () => {
    const valor = pagamentos({
      lista: { tipo: 'erroConexao' },
      resumo: { tipo: 'erroConexao' },
    });
    render(<PaymentsSection pagamentos={valor} />);

    fireEvent.press(
      screen.getByRole('button', { name: 'Tentar novamente, carregar os pagamentos' }),
    );

    expect(valor.tentarLista).toHaveBeenCalledTimes(1);
    expect(valor.tentarResumo).toHaveBeenCalledTimes(1);
  });

  it('should retry only the totals when only the totals fail', () => {
    const valor = pagamentos({ resumo: { tipo: 'erroConexao' } });
    render(<PaymentsSection pagamentos={valor} />);

    fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente, carregar os totais' }));

    expect(valor.tentarResumo).toHaveBeenCalledTimes(1);
    expect(valor.tentarLista).not.toHaveBeenCalled();
  });

  it('should warn and keep the data when a refresh fails', () => {
    render(<PaymentsSection pagamentos={pagamentos({ falhaAoAtualizar: true })} />);

    expect(screen.getByText('Não foi possível atualizar os pagamentos.')).toBeTruthy();
    expect(screen.getByText('1 parcela')).toBeTruthy();
  });
});
