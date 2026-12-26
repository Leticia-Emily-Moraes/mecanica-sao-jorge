import { ErroDeValidacaoError, type ErroDeApi, RecursoNaoEncontradoError } from './api-errors';
import { chamarApi } from './api-request';
import { isListaDeVagas, isVagaRecebida, paraVaga, type Vaga } from './garage-types';

function caminhoDaOcupacao(vagaId: number): string {
  return `/vagas/${encodeURIComponent(String(vagaId))}/ocupacao`;
}

/** `GET /vagas`: todas as vagas, na ordem do número. */
export async function listarVagas(
  token: string,
  signal: AbortSignal,
): Promise<ReadonlyArray<Vaga>> {
  const vagas = await chamarApi({ caminho: '/vagas', token, signal, guarda: isListaDeVagas });
  return vagas.map(paraVaga).sort((a, b) => a.numero - b.numero);
}

/** `PUT /vagas/{id}/ocupacao`: a data de entrada é do servidor. */
export async function ocuparVaga(
  vagaId: number,
  veiculoId: number,
  token: string,
  signal: AbortSignal,
): Promise<Vaga> {
  const vaga = await chamarApi({
    caminho: caminhoDaOcupacao(vagaId),
    metodo: 'PUT',
    corpo: { veiculoId },
    token,
    signal,
    guarda: isVagaRecebida,
  });
  return paraVaga(vaga);
}

function isSemCorpo(valor: unknown): valor is undefined {
  return valor === undefined;
}

/** `DELETE /vagas/{id}/ocupacao`: 204, também quando a vaga já estava livre. */
export function liberarVaga(
  vagaId: number,
  token: string,
  signal: AbortSignal,
): Promise<undefined> {
  return chamarApi({
    caminho: caminhoDaOcupacao(vagaId),
    metodo: 'DELETE',
    token,
    signal,
    guarda: isSemCorpo,
  });
}

/** Por que a API recusou mexer na vaga; `falha` é rede ou servidor e admite reenvio. */
export type RecusaDeVaga =
  'vagaOcupada' | 'veiculoEmOutraVaga' | 'simultaneo' | 'naoEncontrado' | 'falha';

/** Decide pelo `codigo` estável do contrato, nunca pelo texto. */
export function classificarRecusa(erro: ErroDeApi): RecusaDeVaga {
  if (erro instanceof RecursoNaoEncontradoError) {
    return 'naoEncontrado';
  }
  if (!(erro instanceof ErroDeValidacaoError) || erro.status !== 409) {
    return 'falha';
  }
  if (erro.codigo === 'VAGA_OCUPADA') {
    return 'vagaOcupada';
  }
  return erro.codigo === 'VEICULO_EM_OUTRA_VAGA' ? 'veiculoEmOutraVaga' : 'simultaneo';
}
