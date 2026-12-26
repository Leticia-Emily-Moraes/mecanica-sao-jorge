import { isPaginaDe, type Pagina } from './pagination';
import { isDia, isId, isRecord, isValor } from './type-guards';

/** Status calculado pela API (F07). O app só exibe, nunca calcula. */
export const STATUS_PARCELA = ['PENDENTE', 'PARCIAL', 'PAGO', 'ATRASADO'] as const;

export type StatusParcela = (typeof STATUS_PARCELA)[number];

export const FORMAS_DE_PAGAMENTO = ['DINHEIRO', 'PIX', 'CARTAO', 'BOLETO'] as const;

export type FormaDePagamento = (typeof FORMAS_DE_PAGAMENTO)[number];

/** Item de `GET /parcelas`. `clienteNome` serve só para identificar a parcela na tela. */
export type Parcela = {
  readonly id: number;
  readonly ordemServicoId: number;
  readonly clienteNome: string;
  readonly numeroParcela: number;
  readonly totalParcelas: number;
  /** Dia sem hora, `AAAA-MM-DD`. */
  readonly vencimento: string;
  readonly valorPrevisto: number;
  readonly valorPago: number;
  readonly saldo: number;
  readonly status: StatusParcela;
};

export type PagamentoEntrada = {
  readonly valor: number;
  readonly formaPagamento: FormaDePagamento;
  /** `AAAA-MM-DD`. */
  readonly data: string;
};

/** Resposta do `POST`, só com o que o app usa. */
export type Pagamento = {
  readonly id: number;
  readonly lancamentoId: number;
};

function isStatus(valor: unknown): valor is StatusParcela {
  return STATUS_PARCELA.some((status) => status === valor);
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
    isValor(valor.valorPrevisto) &&
    isValor(valor.valorPago) &&
    isValor(valor.saldo) &&
    isStatus(valor.status)
  );
}

export function isPaginaDeParcelas(valor: unknown): valor is Pagina<Parcela> {
  return isPaginaDe(valor, isParcela);
}

export function isPagamento(valor: unknown): valor is Pagamento {
  return isRecord(valor) && isId(valor.id) && isId(valor.lancamentoId);
}
