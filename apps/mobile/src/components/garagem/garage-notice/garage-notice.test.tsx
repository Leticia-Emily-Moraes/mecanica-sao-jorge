import { render, screen } from '@testing-library/react-native';

import { GarageNotice } from './garage-notice';

const VEICULO = { modelo: 'Civic', placa: 'ABC1D23' };

describe('GarageNotice', () => {
  it('should show model and plate when the slot was occupied', () => {
    render(
      <GarageNotice
        resultado={{ tipo: 'ocupada', numero: 2, veiculo: VEICULO, ocupadas: 2, total: 3 }}
      />,
    );

    expect(screen.getByText(/Civic · ABC1D23/)).toBeTruthy();
  });

  it('should show the released slot number when the slot was released', () => {
    render(<GarageNotice resultado={{ tipo: 'liberada', numero: 2, ocupadas: 1, total: 3 }} />);

    expect(screen.getByText(/Vaga 02 liberada\./)).toBeTruthy();
  });

  it('should show the conflict reason when the slot was taken by someone else', () => {
    render(<GarageNotice resultado={{ tipo: 'recusada', numero: 1, recusa: 'vagaOcupada' }} />);

    expect(screen.getByText(/Outra pessoa ocupou a Vaga 01 antes\./)).toBeTruthy();
  });
});
