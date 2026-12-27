import { chamarApi, comParametros } from './api-request';
import type { Pagina } from './pagination';
import {
  isPagamento,
  isPaginaDeParcelas,
  isPaginaDeParcelasEmAberto,
  isResumoDasParcelas,
  type Pagamento,
  type PagamentoEntrada,
  type Parcela,
  type ParcelaEmAberto,
  type ResumoDasParcelas,
  type StatusParcela,
} from './parcelas-types';

export const PARCELAS_POR_PAGINA = 20;
/** Prazo do envio do pagamento e da releitura que o antecede numa nova tentativa. */
export const TEMPO_LIMITE_DO_PAGAMENTO_MS = 20_000;

export type BuscaDeParcelas = {
  /** Sem status a API devolve só as parcelas em aberto. */
  readonly status?: StatusParcela;
  readonly page: number;
};

export function listarParcelas(
  { status, page }: BuscaDeParcelas,
  token: string,
  signal: AbortSignal,
): Promise<Pagina<Parcela>> {
  return chamarApi({
    caminho: comParametros('/parcelas', { status, page, size: PARCELAS_POR_PAGINA }),
    token,
    signal,
    guarda: isPaginaDeParcelas,
  });
}

/** `GET /parcelas` sem status: só as em aberto, do vencimento mais antigo ao mais novo. */
export function listarParcelasEmAberto(
  page: number,
  token: string,
  signal: AbortSignal,
): Promise<Pagina<ParcelaEmAberto>> {
  return chamarApi({
    caminho: comParametros('/parcelas', { page, size: PARCELAS_POR_PAGINA }),
    token,
    signal,
    guarda: isPaginaDeParcelasEmAberto,
  });
}

/** `GET /parcelas/resumo`: os totais vêm prontos da API. */
export function obterResumoDasParcelas(
  token: string,
  signal: AbortSignal,
): Promise<ResumoDasParcelas> {
  return chamarApi({ caminho: '/parcelas/resumo', token, signal, guarda: isResumoDasParcelas });
}

export function registrarPagamento(
  parcelaId: number,
  entrada: PagamentoEntrada,
  token: string,
  signal: AbortSignal,
): Promise<Pagamento> {
  return chamarApi({
    caminho: `/parcelas/${parcelaId}/pagamentos`,
    token,
    signal,
    guarda: isPagamento,
    metodo: 'POST',
    corpo: entrada,
    tempoLimiteMs: TEMPO_LIMITE_DO_PAGAMENTO_MS,
  });
}

/**
 * Relê uma parcela entre as em aberto (a API não tem `GET /parcelas/{id}`).
 * `null`: ela não está mais em aberto.
 */
export async function buscarParcelaEmAberto(
  parcelaId: number,
  token: string,
  signal: AbortSignal,
): Promise<Parcela | null> {
  for (let page = 0; ; page += 1) {
    const pagina = await chamarApi({
      caminho: comParametros('/parcelas', { page, size: PARCELAS_POR_PAGINA }),
      token,
      signal,
      guarda: isPaginaDeParcelas,
      tempoLimiteMs: TEMPO_LIMITE_DO_PAGAMENTO_MS,
    });
    const parcela = pagina.itens.find((item) => item.id === parcelaId);
    if (parcela !== undefined) {
      return parcela;
    }
    if (page + 1 >= pagina.totalPaginas) {
      return null;
    }
  }
}
