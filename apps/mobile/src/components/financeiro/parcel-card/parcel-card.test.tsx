import { fireEvent, render, screen } from '@testing-library/react-native';

import { fakeParcel } from '@/test-utils/fake-parcel';

import { ParcelCard } from './parcel-card';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const semEspacoRigido = (texto: string): string => texto.replace(/\u00a0/g, ' ');

describe('ParcelCard', () => {
  it('should show number, due date, expected value, balance and status from the API', () => {
    render(<ParcelCard parcela={fakeParcel()} onRegistrar={jest.fn()} />);

    expect(screen.getByText('OS #0012 · Parcela 2 de 3')).toBeTruthy();
    expect(screen.getByText('Vence em 10/11/2026')).toBeTruthy();
    expect(screen.getByText(/R\$\s150,00/)).toBeTruthy();
    expect(screen.getByText(/^Pago R\$\s50,00 · Saldo R\$\s100,00$/)).toBeTruthy();
    expect(screen.getByText('Atrasada')).toBeTruthy();
  });

  it('should read the whole card with one label', () => {
    render(<ParcelCard parcela={fakeParcel()} onRegistrar={jest.fn()} />);

    const falado = screen.getByLabelText(/^Cliente Fictício, OS 0012/);

    expect(semEspacoRigido(falado.props.accessibilityLabel as string)).toBe(
      'Cliente Fictício, OS 0012, parcela 2 de 3, vence em 10/11/2026, valor R$ 150,00, ' +
        'pago R$ 50,00, saldo R$ 100,00, Atrasada.',
    );
  });

  it('should hand the parcel over when the payment button is pressed', () => {
    const parcela = fakeParcel();
    const onRegistrar = jest.fn();
    render(<ParcelCard parcela={parcela} onRegistrar={onRegistrar} />);

    fireEvent.press(
      screen.getByRole('button', { name: 'Registrar pagamento da parcela 2 de 3 da OS 0012' }),
    );

    expect(onRegistrar).toHaveBeenCalledWith(parcela);
  });

  it('should offer no action when the parcel is paid', () => {
    render(
      <ParcelCard parcela={fakeParcel({ status: 'PAGO', saldo: 0 })} onRegistrar={jest.fn()} />,
    );

    expect(screen.queryByRole('button')).toBeNull();
  });
});
