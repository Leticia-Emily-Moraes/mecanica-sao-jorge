import { isPaginaDe, type Pagina } from './pagination';
import { isDia, isId, isRecord, isValor } from './type-guards';

export const TIPOS_DE_LANCAMENTO = ['ENTRADA', 'SAIDA'] as const;

export type TipoLancamento = (typeof TIPOS_DE_LANCAMENTO)[number];

/**
 * Item de `GET /financeiro`, só com o que a tela usa: o nome e o id do cliente
 * que a API manda são descartados no serviço (minimização, LGPD).
 */
export type Lancamento = {
  readonly id: number;
  readonly tipo: TipoLancamento;
  /** Sempre positivo: o sentido vem do tipo. */
  readonly valor: number;
  readonly data: string;
  readonly descricao: string | null;
  readonly pagamentoId: number | null;
  readonly ordemServicoId: number | null;
};

export type OrigemDoLancamento = {
  readonly pagamentoId: number;
  readonly ordemServicoId: number;
  readonly parcela: { readonly numero: number; readonly total: number };
};

/** Corpo de `GET /financeiro/{id}`. `origem` nula é lançamento manual. */
export type LancamentoDetalhe = {
  readonly id: number;
  readonly tipo: TipoLancamento;
  readonly valor: number;
  readonly data: string;
  readonly descricao: string | null;
  readonly origem: OrigemDoLancamento | null;
};

/** Corpo de `POST /financeiro` (lançamento manual, sem vínculo com OS ou pagamento). */
export type LancamentoEntrada = {
  readonly tipo: TipoLancamento;
  readonly valor: number;
  readonly descricao: string;
  /** `AAAA-MM-DD`, hoje ou passada. */
  readonly data: string;
};

/** Da resposta do `POST` o app só usa o id. */
export type LancamentoCriado = {
  readonly id: number;
};

export function isLancamentoCriado(valor: unknown): valor is LancamentoCriado {
  return isRecord(valor) && isId(valor.id);
}

function isTipo(valor: unknown): valor is TipoLancamento {
  return TIPOS_DE_LANCAMENTO.some((tipo) => tipo === valor);
}

function isTextoOuNulo(valor: unknown): valor is string | null {
  return valor === null || typeof valor === 'string';
}

function isIdOuNulo(valor: unknown): valor is number | null {
  return valor === null || isId(valor);
}

function temCamposComuns(valor: Record<string, unknown>): boolean {
  return (
    isId(valor.id) &&
    isTipo(valor.tipo) &&
    isValor(valor.valor) &&
    isDia(valor.data) &&
    isTextoOuNulo(valor.descricao)
  );
}

function isLancamento(valor: unknown): valor is Lancamento {
  return (
    isRecord(valor) &&
    temCamposComuns(valor) &&
    isIdOuNulo(valor.pagamentoId) &&
    isIdOuNulo(valor.ordemServicoId)
  );
}

function isOrigem(valor: unknown): valor is OrigemDoLancamento {
  return (
    isRecord(valor) &&
    isId(valor.pagamentoId) &&
    isId(valor.ordemServicoId) &&
    isRecord(valor.parcela) &&
    isId(valor.parcela.numero) &&
    isId(valor.parcela.total)
  );
}

export function isPaginaDeLancamentos(valor: unknown): valor is Pagina<Lancamento> {
  return isPaginaDe(valor, isLancamento);
}

export function isLancamentoDetalhe(valor: unknown): valor is LancamentoDetalhe {
  return (
    isRecord(valor) && temCamposComuns(valor) && (valor.origem === null || isOrigem(valor.origem))
  );
}
