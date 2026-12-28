import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Text } from 'react-native';

import type { PendingPayments } from '@/hooks/use-pending-payments';
import { parcelaDaApi } from '@/test-utils/fake-parcelas';

import { InstallmentList } from './installment-list';

type Sucesso = Extract<PendingPayments['lista'], { readonly tipo: 'sucesso' }>;

function pagamentos(
  lista: Partial<Sucesso> = {},
  parcial: Partial<PendingPayments> = {},
): PendingPayments {
  return {
    lista: {
      tipo: 'sucesso',
      itens: [parcelaDaApi(1), parcelaDaApi(2)],
      total: 2,
      temMais: true,
      atualizando: false,
      carregandoMais: false,
      falhaAoCarregarMais: false,
      falhaAoAtualizar: false,
      ...lista,
    },
    resumo: {
      tipo: 'sucesso',
      dados: { totalAReceber: 700, totalEmAtraso: 0, quantidadeEmAberto: 2 },
      atualizando: false,
    },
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

function renderLista(valor: PendingPayments, onRefresh: () => void = jest.fn()): void {
  render(
    <InstallmentList
      pagamentos={valor}
      header={<Text>Garagem</Text>}
      refreshing={false}
      onRefresh={onRefresh}
    />,
  );
}

describe('InstallmentList', () => {
  beforeEach(() => {
    jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should render the header and one row per installment in the API order', () => {
    renderLista(pagamentos());

    expect(screen.getByText('Garagem')).toBeTruthy();
    expect(screen.getAllByText(/^Marina Exemplo \d$/).map((n) => n.props.children)).toEqual([
      'Marina Exemplo 1',
      'Marina Exemplo 2',
    ]);
  });

  it('should show no row while the first load is pending', () => {
    renderLista(pagamentos({}, { primeiraCarga: true }));

    expect(screen.queryByText('Marina Exemplo 1')).toBeNull();
    expect(screen.getAllByTestId('payments-skeleton').length).toBeGreaterThan(0);
  });

  it('should load the next page when the end is reached', () => {
    const valor = pagamentos();
    renderLista(valor);

    fireEvent(screen.getByTestId('home-list'), 'endReached');

    expect(valor.carregarMais).toHaveBeenCalledTimes(1);
  });

  it('should not repeat a failed page on scroll', () => {
    const valor = pagamentos({ falhaAoCarregarMais: true });
    renderLista(valor);

    fireEvent(screen.getByTestId('home-list'), 'endReached');

    expect(valor.carregarMais).not.toHaveBeenCalled();
  });

  it('should reload when pulled to refresh', () => {
    const onRefresh = jest.fn();
    renderLista(pagamentos(), onRefresh);

    fireEvent(screen.getByTestId('home-list'), 'refresh');

    expect(onRefresh).toHaveBeenCalledTimes(1);
  });
});
