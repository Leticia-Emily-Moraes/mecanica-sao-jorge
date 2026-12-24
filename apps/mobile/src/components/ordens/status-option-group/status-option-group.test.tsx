import { fireEvent, render, screen } from '@testing-library/react-native';

import { StatusOptionGroup } from './status-option-group';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('StatusOptionGroup', () => {
  const onChange = jest.fn();

  beforeEach(() => jest.clearAllMocks());

  it('should name each option with the status and what it means', () => {
    render(
      <StatusOptionGroup options={['FINALIZADA', 'CANCELADA']} value={null} onChange={onChange} />,
    );

    expect(
      screen.getByRole('radio', {
        name: 'Finalizada. O serviço terminou. As parcelas passam a ficar disponíveis.',
      }),
    ).toBeTruthy();
    expect(screen.getByText('CANCELADA')).toBeTruthy();
  });

  it('should mark the chosen option and report a new choice', () => {
    render(
      <StatusOptionGroup
        options={['FINALIZADA', 'CANCELADA']}
        value="FINALIZADA"
        onChange={onChange}
      />,
    );

    expect(screen.getByRole('radio', { checked: true, name: /^Finalizada/ })).toBeTruthy();
    expect(screen.getAllByTestId('status-option-dot')).toHaveLength(1);
    fireEvent.press(screen.getByRole('radio', { name: /^Cancelada/ }));
    expect(onChange).toHaveBeenCalledWith('CANCELADA');
  });

  it('should not react when disabled', () => {
    render(<StatusOptionGroup options={['ENTREGUE']} value={null} onChange={onChange} disabled />);

    fireEvent.press(screen.getByRole('radio', { name: /^Entregue/ }));

    expect(onChange).not.toHaveBeenCalled();
  });
});
