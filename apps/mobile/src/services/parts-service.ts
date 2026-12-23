import { lerDecimal, lerInteiro } from '@/formatters/decimal-input';

import { chamarApi, comParametros } from './api-request';
import type { Pagina } from './pagination';
import { isPaginaDePecas, isPeca, type Peca, type PecaResumo } from './parts-types';

export const TAMANHO_PAGINA_PECAS = 20;

/** `GET /pecas`: busca por nome ou código. */
export function listarPecas(
  busca: { readonly q: string; readonly page: number },
  token: string,
  signal: AbortSignal,
): Promise<Pagina<PecaResumo>> {
  const termo = busca.q.trim();
  return chamarApi({
    caminho: comParametros('/pecas', {
      q: termo === '' ? undefined : termo,
      page: busca.page,
      size: TAMANHO_PAGINA_PECAS,
    }),
    token,
    signal,
    guarda: isPaginaDePecas,
  });
}

/** Valores do formulário de cadastro, como digitados. */
export interface PecaEntrada {
  readonly nome: string;
  readonly codigo: string;
  readonly custo: string;
  readonly precoVenda: string;
  readonly quantidadeInicial: string;
  readonly estoqueMinimo: string;
}

/** `POST /pecas`. */
export function criarPeca(entrada: PecaEntrada, token: string, signal: AbortSignal): Promise<Peca> {
  return chamarApi({
    caminho: '/pecas',
    metodo: 'POST',
    corpo: {
      nome: entrada.nome.trim(),
      codigo: entrada.codigo.trim(),
      custo: lerDecimal(entrada.custo),
      precoVenda: lerDecimal(entrada.precoVenda),
      quantidadeInicial: lerInteiro(entrada.quantidadeInicial),
      estoqueMinimo: lerInteiro(entrada.estoqueMinimo),
    },
    token,
    signal,
    guarda: isPeca,
  });
}

/** Campos editáveis: a API recusa código e quantidade no `PUT`. */
export type PecaEdicaoEntrada = Pick<
  PecaEntrada,
  'nome' | 'custo' | 'precoVenda' | 'estoqueMinimo'
>;

/** `PUT /pecas/{id}`: envia só os quatro campos, mesmo que a entrada traga mais. */
export function atualizarPeca(
  id: number,
  entrada: PecaEdicaoEntrada,
  token: string,
  signal: AbortSignal,
): Promise<Peca> {
  return chamarApi({
    caminho: `/pecas/${encodeURIComponent(String(id))}`,
    metodo: 'PUT',
    corpo: {
      nome: entrada.nome.trim(),
      custo: lerDecimal(entrada.custo),
      precoVenda: lerDecimal(entrada.precoVenda),
      estoqueMinimo: lerInteiro(entrada.estoqueMinimo),
    },
    token,
    signal,
    guarda: isPeca,
  });
}
