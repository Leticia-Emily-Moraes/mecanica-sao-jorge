import { fireEvent, render, screen } from '@testing-library/react-native';

import { fakeEntryDetail } from '@/test-utils/fake-entry';

import { EntryDetails } from './entry-details';

describe('EntryDetails', () => {
  it('should show the payment origin and open its service order', () => {
    const onAbrirOs = jest.fn();
    render(<EntryDetails lancamento={fakeEntryDetail()} onAbrirOs={onAbrirOs} />);

    expect(screen.getByText('Entrada (+)')).toBeTruthy();
    expect(screen.getByLabelText(/^Valor: mais R\$\s100,00$/)).toBeTruthy();
    expect(screen.getByText('Pagamento da OS')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Abrir ordem de serviço 0012' }));

    expect(onAbrirOs).toHaveBeenCalledWith(12);
  });

  it('should show no origin, edit or action for a manual entry', () => {
    render(
      <EntryDetails
        lancamento={fakeEntryDetail({ tipo: 'SAIDA', descricao: null, origem: null })}
        onAbrirOs={jest.fn()}
      />,
    );

    expect(screen.getByText('Saída (−)')).toBeTruthy();
    expect(screen.getByText('Lançamento manual')).toBeTruthy();
    expect(screen.getByText('Manual')).toBeTruthy();
    expect(screen.queryByText('Pagamento')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('should identify the origin payment by value, date and service order', () => {
    render(
      <EntryDetails lancamento={fakeEntryDetail({ descricao: null })} onAbrirOs={jest.fn()} />,
    );

    expect(screen.getByText('Pagamento da parcela 1 de 3 da OS #0012')).toBeTruthy();
    expect(screen.getByText(/^R\$\s100,00 em 10\/11\/2026$/)).toBeTruthy();
    expect(screen.getByText('OS #0012')).toBeTruthy();
  });

  it('should show which installment the origin payment belongs to', () => {
    render(<EntryDetails lancamento={fakeEntryDetail()} onAbrirOs={jest.fn()} />);

    expect(screen.getByText('Parcela')).toBeTruthy();
    expect(screen.getByText('1 de 3')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Editar/ })).toBeNull();
  });
});
