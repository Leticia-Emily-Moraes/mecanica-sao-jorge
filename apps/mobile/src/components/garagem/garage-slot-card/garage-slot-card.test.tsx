import { fireEvent, render, screen } from '@testing-library/react-native';

import type { Vaga } from '@/services/garage-types';

import { GarageSlotCard } from './garage-slot-card';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const AGORA = new Date('2026-12-25T12:00:00Z');
const LIVRE: Vaga = { id: 2, numero: 2, veiculo: null, ocupadaDesde: null };
const OCUPADA: Vaga = {
  id: 1,
  numero: 1,
  veiculo: { id: 9, modelo: 'Civic', placa: 'ABC1D23' },
  ocupadaDesde: '2026-12-25T10:00:00Z',
};

describe('GarageSlotCard', () => {
  it('should show number, time, model, plate and badge of an occupied slot', () => {
    render(<GarageSlotCard vaga={OCUPADA} agora={AGORA} onPress={jest.fn()} />);

    expect(screen.getByText('Vaga 01 · há 2 h')).toBeTruthy();
    expect(screen.getByText('Civic · ABC1D23')).toBeTruthy();
    expect(screen.getByText('Ocupada')).toBeTruthy();
  });

  it('should be a single button read with number, status, time and vehicle', () => {
    render(<GarageSlotCard vaga={OCUPADA} agora={AGORA} onPress={jest.fn()} />);

    expect(
      screen.getByRole('button', {
        name: 'Vaga 01, ocupada há 2 horas, Civic, placa ABC1D23. Liberar.',
      }),
    ).toBeTruthy();
  });

  it('should show a free slot as "Livre" without badge', () => {
    render(<GarageSlotCard vaga={LIVRE} agora={AGORA} onPress={jest.fn()} />);

    expect(screen.getByText('Livre')).toBeTruthy();
    expect(screen.queryByText('Ocupada')).toBeNull();
    expect(screen.getByRole('button', { name: 'Vaga 02, livre. Ocupar.' })).toBeTruthy();
  });

  it('should keep model and plate when the entry date is invalid', () => {
    render(
      <GarageSlotCard
        vaga={{ ...OCUPADA, ocupadaDesde: 'ontem' }}
        agora={AGORA}
        onPress={jest.fn()}
      />,
    );

    expect(screen.getByText('Vaga 01 · Tempo não informado')).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: 'Vaga 01, ocupada, tempo não informado, Civic, placa ABC1D23. Liberar.',
      }),
    ).toBeTruthy();
  });

  it('should hand the slot to the press handler', () => {
    const onPress = jest.fn();
    render(<GarageSlotCard vaga={LIVRE} agora={AGORA} onPress={onPress} />);

    fireEvent.press(screen.getByRole('button'));

    expect(onPress).toHaveBeenCalledWith(LIVRE);
  });
});
