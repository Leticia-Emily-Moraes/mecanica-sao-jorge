import { isPaginaDe, type Pagina } from './pagination';
import { isId, isRecord } from './type-guards';

export const TIPOS_DE_MOVIMENTACAO = ['ENTRADA', 'SAIDA', 'AJUSTE'] as const;

export type TipoDeMovimentacao = (typeof TIPOS_DE_MOVIMENTACAO)[number];

/**
 * Linha do histórico. `quantidade` é a variação com sinal. O campo `usuario`
 * da API (nome de pessoa) é descartado: a tela não o exibe (D5) e o app não
 * guarda dado pessoal que não usa.
 */
export interface Movimentacao {
  readonly id: number;
  readonly tipo: TipoDeMovimentacao;
  readonly quantidade: number;
  readonly quantidadeAnterior: number;
  readonly quantidadePosterior: number;
  readonly motivo: string;
  readonly criadoEm: string;
}

function isTipo(valor: unknown): valor is TipoDeMovimentacao {
  return TIPOS_DE_MOVIMENTACAO.some((tipo) => tipo === valor);
}

export function isMovimentacao(valor: unknown): valor is Movimentacao {
  return (
    isRecord(valor) &&
    isId(valor.id) &&
    isTipo(valor.tipo) &&
    Number.isInteger(valor.quantidade) &&
    Number.isInteger(valor.quantidadeAnterior) &&
    Number.isInteger(valor.quantidadePosterior) &&
    typeof valor.motivo === 'string' &&
    typeof valor.criadoEm === 'string' &&
    !Number.isNaN(Date.parse(valor.criadoEm))
  );
}

export function isPaginaDeMovimentacoes(valor: unknown): valor is Pagina<Movimentacao> {
  return isPaginaDe(valor, isMovimentacao);
}

/** Copia só os campos usados; o resto da resposta não fica em memória. */
export function semUsuario(movimentacao: Movimentacao): Movimentacao {
  const { id, tipo, quantidade, quantidadeAnterior, quantidadePosterior, motivo, criadoEm } =
    movimentacao;
  return { id, tipo, quantidade, quantidadeAnterior, quantidadePosterior, motivo, criadoEm };
}
