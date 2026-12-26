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
    expect(screen.getByText('Sem descrição')).toBeTruthy();
    expect(screen.queryByText('Origem')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
