import type { PecaResumo } from '@/services/parts-types';
import type { Servico } from '@/services/service-catalog-types';

/**
 * A API não tem `GET` por id de serviço nem de peça: o item tocado na lista fica
 * aqui, em memória, e a rota leva só o id. Sem o item, a tela mostra "não
 * encontrado" e manda voltar para a lista.
 */
let servicoSelecionado: Servico | null = null;
let pecaSelecionada: PecaResumo | null = null;

export function selecionarServico(servico: Servico): void {
  servicoSelecionado = servico;
}

export function lerServicoSelecionado(id: number | null): Servico | null {
  return servicoSelecionado?.id === id ? servicoSelecionado : null;
}

export function selecionarPeca(peca: PecaResumo): void {
  pecaSelecionada = peca;
}

export function lerPecaSelecionada(id: number | null): PecaResumo | null {
  return pecaSelecionada?.id === id ? pecaSelecionada : null;
}
