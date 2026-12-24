import { isContagem, isPaginaDe, type Pagina } from './pagination';
import { isId, isRecord } from './type-guards';

/** Item de `GET /pecas`: a lista não traz `custo` nem `ativo`. */
export interface PecaResumo {
  readonly id: number;
  readonly nome: string;
  readonly codigo: string;
  readonly precoVenda: number;
  readonly quantidadeEstoque: number;
  readonly estoqueMinimo: number;
  /** Calculado pela API; o app não recalcula. */
  readonly estoqueBaixo: boolean;
}

/** Resposta de `POST` e `PUT /pecas`. */
export interface Peca extends PecaResumo {
  readonly custo: number;
  readonly ativo: boolean;
}

export function isPecaResumo(valor: unknown): valor is PecaResumo {
  return (
    isRecord(valor) &&
    isId(valor.id) &&
    typeof valor.nome === 'string' &&
    typeof valor.codigo === 'string' &&
    typeof valor.precoVenda === 'number' &&
    Number.isInteger(valor.quantidadeEstoque) &&
    isContagem(valor.estoqueMinimo) &&
    typeof valor.estoqueBaixo === 'boolean'
  );
}

export function isPeca(valor: unknown): valor is Peca {
  return (
    isRecord(valor) &&
    typeof valor.custo === 'number' &&
    typeof valor.ativo === 'boolean' &&
    isPecaResumo(valor)
  );
}

export function isPaginaDePecas(valor: unknown): valor is Pagina<PecaResumo> {
  return isPaginaDe(valor, isPecaResumo);
}
