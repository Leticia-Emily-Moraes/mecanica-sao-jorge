import { fireEvent, screen } from '@testing-library/react-native';
import { TextInput } from 'react-native';

import type { OrderClientOptions } from '@/hooks/use-order-client-options';
import type { OrderForm } from '@/hooks/use-order-form';
import type { OpcoesDeVeiculo } from '@/hooks/use-order-vehicle-options';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { OrderCreateForm } from './order-create-form';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const CLIENTES = {
  estado: { tipo: 'vazio' },
  termo: '',
} as unknown as OrderClientOptions;

function formulario(parcial: Partial<OrderForm> = {}): OrderForm {
  return {
    valores: { clienteId: 1, veiculoId: 2, descricaoProblema: '', previsaoEntrega: '' },
    cliente: { id: 1, nome: 'Cliente Ficticio' },
    errosDeCampo: {},
    estadoEnvio: 'idle',
    recusaGeral: false,
    mensagemDaApi: null,
    recusas: 0,
    enviar: jest.fn(),
    ...parcial,
  } as unknown as OrderForm;
}

function renderFormulario(
  form: OrderForm,
  opcoes: OpcoesDeVeiculo = {
    tipo: 'sucesso',
    veiculos: [{ id: 2, placa: 'ABC1D23', modelo: 'Gol' }],
  },
  onRegisterVehicle = jest.fn(),
): void {
  renderWithSafeArea(
    <OrderCreateForm
      form={form}
      clientes={CLIENTES}
      veiculos={{ opcoes, tentarNovamente: jest.fn() }}
      onCancel={jest.fn()}
      onRegisterVehicle={onRegisterVehicle}
    />,
  );
}

describe('OrderCreateForm', () => {
  it('should summarize and focus the first invalid field when a submit is refused', () => {
    const focar = jest.spyOn(TextInput.prototype, 'focus');

    renderFormulario(
      formulario({
        estadoEnvio: 'erroValidacao',
        recusas: 1,
        errosDeCampo: {
          descricaoProblema: 'os.criar.erro.problemaObrigatorio',
          previsaoEntrega: 'os.criar.erro.previsaoObrigatoria',
        },
      }),
    );

    expect(screen.getByText('Corrija os 2 campos destacados para abrir a OS.')).toBeTruthy();
    expect(screen.getByText('Informe a descrição do problema.')).toBeTruthy();
    expect(focar).toHaveBeenCalledTimes(1);
    focar.mockRestore();
  });

  it('should show the API message when the API refuses by business rule', () => {
    renderFormulario(
      formulario({ estadoEnvio: 'erroRegra', mensagemDaApi: 'Veículo de outro cliente.' }),
    );

    expect(screen.getByText('Veículo de outro cliente.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Abrir OS' })).toBeTruthy();
  });

  it('should keep the data message and offer retry when the connection fails', () => {
    renderFormulario(formulario({ estadoEnvio: 'erroConexao' }));

    expect(screen.getByText(/Seus dados foram mantidos/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
  });

  it('should disable both actions while saving', () => {
    renderFormulario(formulario({ estadoEnvio: 'enviando' }));

    for (const nome of ['Abrir OS', 'Cancelar']) {
      expect(screen.getByRole('button', { name: nome }).props.accessibilityState).toMatchObject({
        disabled: true,
      });
    }
    expect(screen.getByText('Abrindo OS…')).toBeTruthy();
  });

  it('should offer to register a vehicle and block opening when the client has none', () => {
    const onRegisterVehicle = jest.fn();
    renderFormulario(formulario(), { tipo: 'sucesso', veiculos: [] }, onRegisterVehicle);

    fireEvent.press(screen.getByRole('button', { name: 'Cadastrar veículo' }));

    expect(onRegisterVehicle).toHaveBeenCalledWith(1);
    expect(screen.queryByRole('button', { name: 'Cancelar' })).toBeNull();
  });
});
