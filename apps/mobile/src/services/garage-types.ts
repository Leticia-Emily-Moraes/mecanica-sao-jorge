import { isId, isListaDe, isRecord } from './type-guards';

export interface VeiculoDaVaga {
  readonly id: number;
  readonly modelo: string;
  readonly placa: string;
}

export interface Vaga {
  readonly id: number;
  readonly numero: number;
  /** `null` é vaga livre. */
  readonly veiculo: VeiculoDaVaga | null;
  readonly ocupadaDesde: string | null;
}

/** Como chega da API: a data só é conferida depois, para não derrubar a lista inteira. */
export type VagaRecebida = Omit<Vaga, 'ocupadaDesde'> & { readonly ocupadaDesde?: unknown };

function isVeiculoDaVaga(valor: unknown): valor is VeiculoDaVaga {
  return (
    isRecord(valor) &&
    isId(valor.id) &&
    typeof valor.modelo === 'string' &&
    typeof valor.placa === 'string'
  );
}

export function isVagaRecebida(valor: unknown): valor is VagaRecebida {
  return (
    isRecord(valor) &&
    isId(valor.id) &&
    isId(valor.numero) &&
    (valor.veiculo === null || isVeiculoDaVaga(valor.veiculo))
  );
}

/** A garagem sempre tem vaga: lista vazia é resposta fora do contrato. */
export function isListaDeVagas(valor: unknown): valor is ReadonlyArray<VagaRecebida> {
  return isListaDe(valor, isVagaRecebida) && valor.length > 0;
}

/** Fica só com os campos do contrato; o que vier a mais da API não vai para a memória. */
export function paraVaga({ id, numero, veiculo, ocupadaDesde }: VagaRecebida): Vaga {
  return {
    id,
    numero,
    veiculo:
      veiculo === null ? null : { id: veiculo.id, modelo: veiculo.modelo, placa: veiculo.placa },
    ocupadaDesde: typeof ocupadaDesde === 'string' ? ocupadaDesde : null,
  };
}
