import { lerDecimal } from '@/formatters/decimal-input';

import { chamarApi, comParametros } from './api-request';
import type { Pagina } from './pagination';
import { isPaginaDeServicos, isServico, type Servico } from './service-catalog-types';

export const TAMANHO_PAGINA_SERVICOS = 20;

/** `GET /servicos`: sem `ativo`, traz ativos e inativos (D3). */
export function listarServicos(
  busca: { readonly q: string; readonly page: number; readonly ativo?: true },
  token: string,
  signal: AbortSignal,
): Promise<Pagina<Servico>> {
  const termo = busca.q.trim();
  return chamarApi({
    caminho: comParametros('/servicos', {
      q: termo === '' ? undefined : termo,
      ativo: busca.ativo === true ? 'true' : undefined,
      page: busca.page,
      size: TAMANHO_PAGINA_SERVICOS,
    }),
    token,
    signal,
    guarda: isPaginaDeServicos,
  });
}

/** Valores do formulário, como digitados. */
export interface ServicoEntrada {
  readonly nome: string;
  readonly valorPadraoMaoObra: string;
  readonly tempoEstimadoHoras: string;
}

/** Número ilegível vai como `null` e a API recusa; o formulário valida antes. */
function montarCorpo(entrada: ServicoEntrada): Readonly<Record<string, string | number | null>> {
  return {
    nome: entrada.nome.trim(),
    valorPadraoMaoObra: lerDecimal(entrada.valorPadraoMaoObra),
    tempoEstimadoHoras: lerDecimal(entrada.tempoEstimadoHoras),
  };
}

/** `POST /servicos`. */
export function criarServico(
  entrada: ServicoEntrada,
  token: string,
  signal: AbortSignal,
): Promise<Servico> {
  return chamarApi({
    caminho: '/servicos',
    metodo: 'POST',
    corpo: montarCorpo(entrada),
    token,
    signal,
    guarda: isServico,
  });
}

/** `PUT /servicos/{id}`: corpo inteiro, com `ativo` obrigatório. */
export function atualizarServico(
  id: number,
  entrada: ServicoEntrada & { readonly ativo: boolean },
  token: string,
  signal: AbortSignal,
): Promise<Servico> {
  return chamarApi({
    caminho: `/servicos/${encodeURIComponent(String(id))}`,
    metodo: 'PUT',
    corpo: { ...montarCorpo(entrada), ativo: entrada.ativo },
    token,
    signal,
    guarda: isServico,
  });
}
