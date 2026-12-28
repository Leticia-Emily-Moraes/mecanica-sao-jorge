import { fireEvent, render, screen } from '@testing-library/react-native';

import { fakeEntry } from '@/test-utils/fake-entry';

import { EntryCard } from './entry-card';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('EntryCard', () => {
  it('should show type as text, signed value and payment origin', () => {
    render(<EntryCard lancamento={fakeEntry()} onAbrir={jest.fn()} />);

    expect(screen.getByText('Entrada · 10/11/2026')).toBeTruthy();
    expect(screen.getByText(/^\+ R\$\s100,00$/)).toBeTruthy();
    expect(screen.getByText('Origem: pagamento da OS #0012')).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Entrada, mais R\$\s100,00/ })).toBeTruthy();
  });

  it('should mark a manual expense without description', () => {
    render(
      <EntryCard
        lancamento={fakeEntry({
          tipo: 'SAIDA',
          descricao: null,
          pagamentoId: null,
          ordemServicoId: null,
        })}
        onAbrir={jest.fn()}
      />,
    );

    expect(screen.getByText('Saída · 10/11/2026')).toBeTruthy();
    expect(screen.getByText(/^− R\$\s100,00$/)).toBeTruthy();
    expect(screen.getByText('Lançamento manual')).toBeTruthy();
    expect(screen.getByText('Origem: Manual')).toBeTruthy();
  });

  it('should name the payment origin when there is no description', () => {
    render(<EntryCard lancamento={fakeEntry({ descricao: null })} onAbrir={jest.fn()} />);

    expect(screen.getByText('Pagamento da OS #0012')).toBeTruthy();
    expect(screen.getByText('Origem: pagamento da OS')).toBeTruthy();
  });

  it('should open the pressed entry', () => {
    const onAbrir = jest.fn();
    render(<EntryCard lancamento={fakeEntry()} onAbrir={onAbrir} />);

    fireEvent.press(screen.getByRole('button'));

    expect(onAbrir).toHaveBeenCalledWith(fakeEntry());
  });
});
