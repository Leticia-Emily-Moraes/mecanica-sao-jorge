import { listarVeiculosParaOs } from '@/services/order-options-service';
import type { VeiculoDaOs } from '@/services/orders-types';

import { useResource } from './use-resource';

export type OpcoesDeVeiculo =
  | { readonly tipo: 'semCliente' }
  | { readonly tipo: 'carregando' }
  | { readonly tipo: 'erro' }
  | { readonly tipo: 'sucesso'; readonly veiculos: ReadonlyArray<VeiculoDaOs> };

export interface OrderVehicleOptions {
  readonly opcoes: OpcoesDeVeiculo;
  readonly tentarNovamente: () => void;
}

type Carga = {
  readonly clienteId: number;
  readonly veiculos: ReadonlyArray<VeiculoDaOs>;
};

async function carregar(clienteId: number, token: string, signal: AbortSignal): Promise<Carga> {
  return { clienteId, veiculos: await listarVeiculosParaOs(clienteId, token, signal) };
}

/** Veículos do cliente escolhido; a lista de um cliente nunca aparece para outro. */
export function useOrderVehicleOptions(clienteId: number | null): OrderVehicleOptions {
  const { estado, tentarNovamente } = useResource<Carga>(clienteId, carregar);

  function opcoes(): OpcoesDeVeiculo {
    if (clienteId === null) {
      return { tipo: 'semCliente' };
    }
    if (estado.tipo === 'erroConexao' || estado.tipo === 'naoEncontrado') {
      return { tipo: 'erro' };
    }
    return estado.tipo === 'sucesso' && estado.dados.clienteId === clienteId
      ? { tipo: 'sucesso', veiculos: estado.dados.veiculos }
      : { tipo: 'carregando' };
  }

  return { opcoes: opcoes(), tentarNovamente };
}
