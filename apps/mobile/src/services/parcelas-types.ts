import { isContagem, isPaginaDe, type Pagina } from './pagination';
import { isId, isRecord } from './type-guards';

/** Status calculados pela API para parcelas em aberto (F07). O app nunca calcula. */
const STATUS_EM_ABERTO = ['ATRASADO', 'PARCIAL', 'PENDENTE'] as const;

export type StatusParcelaEmAberto = (typeof STATUS_EM_ABERTO)[number];

/** Item de `GET /parcelas`, só com o que o app usa. */
export type Parcela = {
  readonly id: number;
  readonly ordemServicoId: number;
  readonly clienteNome: string;
  readonly numeroParcela: number;
  readonly totalParcelas: number;
  /** Dia sem hora, `AAAA-MM-DD`. */
  readonly vencimento: string;
  readonly saldo: number;
  readonly status: StatusParcelaEmAberto;
};

/** `GET /parcelas/resumo` (F52). `totalEmAtraso` já está contido em `totalAReceber`. */
export type ResumoDasParcelas = {
  readonly totalAReceber: number;
  readonly totalEmAtraso: number;
  readonly quantidadeEmAberto: number;
};

function isValor(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isFinite(valor) && valor >= 0;
}

function isDia(valor: unknown): valor is string {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false;
  }
  const data = new Date(`${valor}T00:00:00Z`);
  // 31/02 vira março no `Date`: se o dia não volta igual, ele não existe.
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(valor);
}

function isStatus(valor: unknown): valor is StatusParcelaEmAberto {
  return STATUS_EM_ABERTO.some((status) => status === valor);
}

function isParcela(valor: unknown): valor is Parcela {
  return (
    isRecord(valor) &&
    isId(valor.id) &&
    isId(valor.ordemServicoId) &&
    typeof valor.clienteNome === 'string' &&
    isId(valor.numeroParcela) &&
    isId(valor.totalParcelas) &&
    isDia(valor.vencimento) &&
    isValor(valor.saldo) &&
    isStatus(valor.status)
  );
}

export function isPaginaDeParcelas(valor: unknown): valor is Pagina<Parcela> {
  return isPaginaDe(valor, isParcela);
}

export function isResumoDasParcelas(valor: unknown): valor is ResumoDasParcelas {
  return (
    isRecord(valor) &&
    isValor(valor.totalAReceber) &&
    isValor(valor.totalEmAtraso) &&
    isContagem(valor.quantidadeEmAberto)
  );
}
