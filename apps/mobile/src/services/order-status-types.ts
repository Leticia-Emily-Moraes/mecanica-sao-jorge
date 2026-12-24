import { isStatusOs, type StatusOs } from './orders-types';

/** Por que a troca de status não aconteceu, já separado pelo que a tela faz em cada caso. */
export type ErroDaTroca =
  | { readonly tipo: 'escolhaObrigatoria' }
  | { readonly tipo: 'recusada'; readonly codigo: string | null; readonly mensagem: string }
  | { readonly tipo: 'conflito' }
  | { readonly tipo: 'falha' };

/** `GET /ordens-servico/{id}/transicoes`: os status para os quais a OS pode ir agora. */
export function isListaDeStatus(valor: unknown): valor is readonly StatusOs[] {
  return Array.isArray(valor) && valor.every(isStatusOs);
}
