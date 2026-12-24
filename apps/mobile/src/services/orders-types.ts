import { isPaginaDe, type Pagina } from './pagination';
import { isId, isRecord } from './type-guards';

/** Os sete status do contrato (`docs/api/ordens-servico.md`), na ordem do fluxo. */
export const STATUS_OS = [
  'ABERTA',
  'EM_ANALISE',
  'AGUARDANDO_PECA',
  'EM_ANDAMENTO',
  'FINALIZADA',
  'ENTREGUE',
  'CANCELADA',
] as const;

export type StatusOs = (typeof STATUS_OS)[number];

/** O que a listagem mostra do cliente: só o nome. */
export type ClienteDaOs = {
  readonly id: number;
  readonly nome: string;
};

export type VeiculoDaOs = {
  readonly id: number;
  readonly placa: string;
  readonly modelo: string;
};

/** Item de `GET /ordens-servico`. `valorTotal` vem pronto da API; o app não calcula. */
export type OrdemResumo = {
  readonly id: number;
  readonly status: StatusOs;
  /** `AAAA-MM-DD`; `null` em OS antiga sem previsão. */
  readonly previsaoEntrega: string | null;
  readonly valorTotal: number;
  readonly cliente: ClienteDaOs;
  readonly veiculo: VeiculoDaOs;
};

export type FiltroDeOrdens = {
  readonly status?: StatusOs;
  readonly q?: string;
  readonly page: number;
};

/** Corpo de `POST /ordens-servico`. */
export type NovaOrdemCorpo = {
  readonly clienteId: number;
  readonly veiculoId: number;
  readonly descricaoProblema: string;
  /** `AAAA-MM-DD`. */
  readonly previsaoEntrega: string;
};

/** Do 201 o app só precisa do número, para a confirmação. */
export type OrdemCriada = {
  readonly id: number;
  readonly status: StatusOs;
};

export function isStatusOs(valor: unknown): valor is StatusOs {
  return STATUS_OS.some((status) => status === valor);
}

const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;

function isDataOuNula(valor: unknown): valor is string | null {
  return valor === null || (typeof valor === 'string' && DATA_ISO.test(valor));
}

export function isOrdemResumo(valor: unknown): valor is OrdemResumo {
  return (
    isRecord(valor) &&
    isId(valor.id) &&
    isStatusOs(valor.status) &&
    isDataOuNula(valor.previsaoEntrega) &&
    typeof valor.valorTotal === 'number' &&
    Number.isFinite(valor.valorTotal) &&
    isRecord(valor.cliente) &&
    isId(valor.cliente.id) &&
    typeof valor.cliente.nome === 'string' &&
    isRecord(valor.veiculo) &&
    isId(valor.veiculo.id) &&
    typeof valor.veiculo.placa === 'string' &&
    typeof valor.veiculo.modelo === 'string'
  );
}

export function isPaginaDeOrdens(valor: unknown): valor is Pagina<OrdemResumo> {
  return isPaginaDe(valor, isOrdemResumo);
}

export function isOrdemCriada(valor: unknown): valor is OrdemCriada {
  return isRecord(valor) && isId(valor.id) && isStatusOs(valor.status);
}
