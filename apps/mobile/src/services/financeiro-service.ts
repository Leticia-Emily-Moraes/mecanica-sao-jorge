import { chamarApi, comParametros } from './api-request';
import {
  isLancamentoCriado,
  isLancamentoDetalhe,
  isPaginaDeLancamentos,
  type Lancamento,
  type LancamentoCriado,
  type LancamentoDetalhe,
  type LancamentoEntrada,
  type TipoLancamento,
} from './financeiro-types';
import type { Pagina } from './pagination';

export const LANCAMENTOS_POR_PAGINA = 20;
/** Prazo do envio do lançamento manual. */
export const TEMPO_LIMITE_DO_LANCAMENTO_MS = 20_000;

export type BuscaDeLancamentos = {
  /** Sem tipo a API devolve entradas e saídas. */
  readonly tipo?: TipoLancamento;
  /** `AAAA-MM-DD`. Sem período a API devolve tudo. */
  readonly dataInicio?: string;
  readonly dataFim?: string;
  readonly page: number;
};

export async function listarLancamentos(
  { tipo, dataInicio, dataFim, page }: BuscaDeLancamentos,
  token: string,
  signal: AbortSignal,
): Promise<Pagina<Lancamento>> {
  const pagina = await chamarApi({
    caminho: comParametros('/financeiro', {
      tipo,
      dataInicio,
      dataFim,
      page,
      size: LANCAMENTOS_POR_PAGINA,
    }),
    token,
    signal,
    guarda: isPaginaDeLancamentos,
  });
  // Cópia campo a campo: o que a tela não usa (cliente) não fica em memória.
  return {
    ...pagina,
    itens: pagina.itens.map(
      ({ id, tipo, valor, data, descricao, pagamentoId, ordemServicoId }) => ({
        id,
        tipo,
        valor,
        data,
        descricao,
        pagamentoId,
        ordemServicoId,
      }),
    ),
  };
}

export function obterLancamento(
  id: number,
  token: string,
  signal: AbortSignal,
): Promise<LancamentoDetalhe> {
  return chamarApi({
    caminho: `/financeiro/${id}`,
    token,
    signal,
    guarda: isLancamentoDetalhe,
  });
}

export async function criarLancamento(
  { tipo, valor, descricao, data }: LancamentoEntrada,
  token: string,
  signal: AbortSignal,
  chaveDeIdempotencia?: string,
): Promise<LancamentoCriado> {
  const { id } = await chamarApi({
    caminho: '/financeiro',
    metodo: 'POST',
    corpo: { tipo, valor, descricao, data },
    token,
    signal,
    guarda: isLancamentoCriado,
    tempoLimiteMs: TEMPO_LIMITE_DO_LANCAMENTO_MS,
    chaveDeIdempotencia,
  });
  return { id };
}
