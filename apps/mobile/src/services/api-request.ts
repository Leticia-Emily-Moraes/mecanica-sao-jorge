import {
  type CampoComErro,
  ConflitoError,
  ErroDeValidacaoError,
  FalhaDeConexaoError,
  RecursoNaoEncontradoError,
  RegraDeNegocioError,
  RequisicaoCanceladaError,
} from './api-errors';
import { fetchAutenticado, SessaoExpiradaError } from './http-client';
import { isRecord, isTextoOuNulo } from './type-guards';

export type MetodoHttp = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface PedidoApi<T> {
  readonly caminho: string;
  readonly token: string;
  readonly signal: AbortSignal;
  /** Confere a forma da resposta; fora dela o app trata como falha, nunca renderiza. */
  readonly guarda: (valor: unknown) => valor is T;
  readonly metodo?: MetodoHttp;
  readonly corpo?: unknown;
  /** Sem resposta neste prazo a chamada é abortada e vira falha de conexão. */
  readonly tempoLimiteMs?: number;
  /** Vai no cabeçalho `Idempotency-Key`: reenviar não grava de novo. */
  readonly chaveDeIdempotencia?: string;
}

type Parametros = Readonly<Record<string, string | number | undefined>>;

/** Anexa query string só com os parâmetros presentes, todos codificados. */
export function comParametros(caminho: string, parametros: Parametros): string {
  const pares = Object.entries(parametros)
    .filter((par): par is [string, string | number] => par[1] !== undefined)
    .map(([nome, valor]) => `${encodeURIComponent(nome)}=${encodeURIComponent(String(valor))}`);
  return pares.length === 0 ? caminho : `${caminho}?${pares.join('&')}`;
}

function isCampoComErro(valor: unknown): valor is CampoComErro {
  return isRecord(valor) && typeof valor.campo === 'string' && isTextoOuNulo(valor.chave ?? null);
}

async function lerJson(resposta: Response): Promise<unknown> {
  try {
    return await resposta.json();
  } catch {
    return undefined;
  }
}

/** Teto do texto da API que pode chegar à tela. */
const MAX_MENSAGEM = 200;

function textoDoContrato(corpo: unknown, campo: 'codigo' | 'mensagem'): string | null {
  const valor = isRecord(corpo) ? corpo[campo] : undefined;
  return typeof valor === 'string' && valor !== '' ? valor.slice(0, MAX_MENSAGEM) : null;
}

async function traduzirErro(resposta: Response): Promise<Error> {
  if (resposta.status === 404 || resposta.status === 422) {
    const corpo = await lerJson(resposta);
    const codigo = textoDoContrato(corpo, 'codigo');
    const mensagem = textoDoContrato(corpo, 'mensagem');
    if (resposta.status === 404) {
      return new RecursoNaoEncontradoError(codigo, mensagem);
    }
    return mensagem === null
      ? new FalhaDeConexaoError('servidor')
      : new RegraDeNegocioError(codigo, mensagem);
  }
  if (resposta.status === 400 || resposta.status === 409) {
    const corpo = await lerJson(resposta);
    // O 409 é conflito mesmo sem a lista `erros` no corpo.
    if (resposta.status === 409 && !(isRecord(corpo) && Array.isArray(corpo.erros))) {
      return new ConflitoError([], null, textoDoContrato(corpo, 'codigo'));
    }
    if (isRecord(corpo) && Array.isArray(corpo.erros)) {
      const campos = corpo.erros.filter(isCampoComErro).map((item) => ({
        campo: item.campo,
        chave: item.chave ?? null,
      }));
      const conflito =
        resposta.status === 409 && campos.length === 0 && typeof corpo.mensagem === 'string'
          ? corpo.mensagem
          : null;
      const codigo = textoDoContrato(corpo, 'codigo');
      return resposta.status === 409
        ? new ConflitoError(campos, conflito, codigo)
        : new ErroDeValidacaoError(400, campos, conflito, codigo);
    }
    return new FalhaDeConexaoError('respostaInesperada');
  }
  return new FalhaDeConexaoError('servidor');
}

/**
 * Única porta de saída de rede de Clientes e Veículos: traduz status e falha
 * de rede em erro tipado (ADR-030, D2) e confere o JSON antes de devolvê-lo.
 * Não registra nada: nem URL, nem corpo, nem token.
 */
export async function chamarApi<T>(pedido: PedidoApi<T>): Promise<T> {
  const { tempoLimiteMs, signal } = pedido;
  if (tempoLimiteMs === undefined) {
    return executarPedido(pedido);
  }

  const controlador = new AbortController();
  const cancelar = (): void => controlador.abort();
  signal.addEventListener('abort', cancelar);
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  // A corrida cobre o `fetch` que ignora o aborto e a leitura do corpo que não termina.
  const limite = new Promise<never>((_, rejeitar) => {
    temporizador = setTimeout(() => {
      rejeitar(new FalhaDeConexaoError('semResposta'));
      controlador.abort();
    }, tempoLimiteMs);
  });
  try {
    return await Promise.race([executarPedido({ ...pedido, signal: controlador.signal }), limite]);
  } finally {
    clearTimeout(temporizador);
    signal.removeEventListener('abort', cancelar);
  }
}

async function executarPedido<T>(pedido: PedidoApi<T>): Promise<T> {
  const { caminho, token, signal, guarda, metodo = 'GET', corpo } = pedido;
  const temCorpo = corpo !== undefined;
  const { chaveDeIdempotencia } = pedido;
  const cabecalhos = {
    ...(temCorpo ? { 'Content-Type': 'application/json' } : {}),
    ...(chaveDeIdempotencia === undefined ? {} : { 'Idempotency-Key': chaveDeIdempotencia }),
  };

  let resposta: Response;
  try {
    resposta = await fetchAutenticado(caminho, token, {
      method: metodo,
      signal,
      headers: cabecalhos,
      body: temCorpo ? JSON.stringify(corpo) : undefined,
    });
  } catch (erro) {
    if (erro instanceof SessaoExpiradaError) {
      throw erro;
    }
    throw signal.aborted ? new RequisicaoCanceladaError() : new FalhaDeConexaoError('semResposta');
  }

  if (!resposta.ok) {
    throw await traduzirErro(resposta);
  }

  const json = await lerJson(resposta);
  if (!guarda(json)) {
    throw new FalhaDeConexaoError('respostaInesperada');
  }
  return json;
}
