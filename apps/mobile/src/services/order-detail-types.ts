import { isStatusOs, type ClienteDaOs, type StatusOs } from './orders-types';
import { isId, isListaDe, isRecord, isTextoOuNulo } from './type-guards';

export type VeiculoDoDetalhe = {
  readonly id: number;
  readonly placa: string;
  readonly marca: string;
  readonly modelo: string;
};

/** Valores congelados na venda: vêm da OS, nunca do catálogo. */
export type ItemDeServico = {
  readonly id: number;
  readonly servicoId: number;
  readonly nome: string;
  readonly valorCobrado: number;
  readonly quantidade: number;
  readonly subtotal: number;
};

export type ItemDePeca = {
  readonly id: number;
  readonly pecaId: number;
  readonly nome: string;
  readonly codigo: string;
  readonly valorUnitarioCobrado: number;
  readonly quantidade: number;
  readonly subtotal: number;
};

/** Corpo de `GET /ordens-servico/{id}`. Todos os totais vêm prontos da API. */
export type OrdemDetalhe = {
  readonly id: number;
  readonly status: StatusOs;
  /** Instante em UTC. */
  readonly dataAbertura: string;
  /** `AAAA-MM-DD`; `null` em OS antiga sem previsão. */
  readonly previsaoEntrega: string | null;
  readonly descricaoProblema: string;
  readonly cliente: ClienteDaOs;
  readonly veiculo: VeiculoDoDetalhe;
  readonly itensServico: readonly ItemDeServico[];
  readonly itensPecas: readonly ItemDePeca[];
  readonly subtotalServicos: number;
  readonly subtotalPecas: number;
  readonly desconto: number;
  readonly valorTotal: number;
};

function isNumero(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isFinite(valor);
}

function isItemDeServico(valor: unknown): valor is ItemDeServico {
  return (
    isRecord(valor) &&
    isId(valor.id) &&
    isId(valor.servicoId) &&
    typeof valor.nome === 'string' &&
    isNumero(valor.valorCobrado) &&
    isId(valor.quantidade) &&
    isNumero(valor.subtotal)
  );
}

function isItemDePeca(valor: unknown): valor is ItemDePeca {
  return (
    isRecord(valor) &&
    isId(valor.id) &&
    isId(valor.pecaId) &&
    typeof valor.nome === 'string' &&
    typeof valor.codigo === 'string' &&
    isNumero(valor.valorUnitarioCobrado) &&
    isId(valor.quantidade) &&
    isNumero(valor.subtotal)
  );
}

function isCliente(valor: unknown): valor is ClienteDaOs {
  return isRecord(valor) && isId(valor.id) && typeof valor.nome === 'string';
}

function isVeiculo(valor: unknown): valor is VeiculoDoDetalhe {
  return (
    isRecord(valor) &&
    isId(valor.id) &&
    typeof valor.placa === 'string' &&
    typeof valor.marca === 'string' &&
    typeof valor.modelo === 'string'
  );
}

function isInstante(valor: unknown): valor is string {
  return typeof valor === 'string' && !Number.isNaN(Date.parse(valor));
}

export function isOrdemDetalhe(valor: unknown): valor is OrdemDetalhe {
  return (
    isRecord(valor) &&
    isId(valor.id) &&
    isStatusOs(valor.status) &&
    isInstante(valor.dataAbertura) &&
    isTextoOuNulo(valor.previsaoEntrega) &&
    (valor.previsaoEntrega === null || /^\d{4}-\d{2}-\d{2}$/.test(valor.previsaoEntrega)) &&
    typeof valor.descricaoProblema === 'string' &&
    isCliente(valor.cliente) &&
    isVeiculo(valor.veiculo) &&
    isListaDe(valor.itensServico, isItemDeServico) &&
    isListaDe(valor.itensPecas, isItemDePeca) &&
    isNumero(valor.subtotalServicos) &&
    isNumero(valor.subtotalPecas) &&
    isNumero(valor.desconto) &&
    isNumero(valor.valorTotal)
  );
}
