import { lerInteiro } from '@/formatters/decimal-input';

import { chamarApi, comParametros } from './api-request';
import type { Pagina } from './pagination';
import {
  isMovimentacao,
  isPaginaDeMovimentacoes,
  type Movimentacao,
  semUsuario,
  type TipoDeMovimentacao,
} from './stock-movements-types';

export const TAMANHO_PAGINA_MOVIMENTACOES = 20;

function caminhoDasMovimentacoes(pecaId: number): string {
  return `/pecas/${encodeURIComponent(String(pecaId))}/movimentacoes`;
}

/** `GET /pecas/{id}/movimentacoes`: mais recente primeiro. */
export async function listarMovimentacoes(
  pecaId: number,
  page: number,
  token: string,
  signal: AbortSignal,
): Promise<Pagina<Movimentacao>> {
  const pagina = await chamarApi({
    caminho: comParametros(caminhoDasMovimentacoes(pecaId), {
      page,
      size: TAMANHO_PAGINA_MOVIMENTACOES,
    }),
    token,
    signal,
    guarda: isPaginaDeMovimentacoes,
  });
  return { ...pagina, itens: pagina.itens.map(semUsuario) };
}

export interface MovimentacaoEntrada {
  readonly tipo: TipoDeMovimentacao;
  /** Diferença em `ENTRADA` e `SAIDA`; contagem final em `AJUSTE`. */
  readonly quantidade: string;
  readonly motivo: string;
}

/** `POST /pecas/{id}/movimentacoes`. Sem chave de idempotência: nunca reenviar sozinho. */
export async function registrarMovimentacao(
  pecaId: number,
  entrada: MovimentacaoEntrada,
  token: string,
  signal: AbortSignal,
): Promise<Movimentacao> {
  const criada = await chamarApi({
    caminho: caminhoDasMovimentacoes(pecaId),
    metodo: 'POST',
    corpo: {
      tipo: entrada.tipo,
      quantidade: lerInteiro(entrada.quantidade),
      motivo: entrada.motivo.trim(),
    },
    token,
    signal,
    guarda: isMovimentacao,
  });
  return semUsuario(criada);
}
