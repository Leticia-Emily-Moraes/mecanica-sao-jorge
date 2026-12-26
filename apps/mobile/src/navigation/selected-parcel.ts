import type { Parcela } from '@/services/parcelas-types';

/**
 * A API não tem `GET /parcelas/{id}`: a parcela tocada na lista fica aqui, em
 * memória, e a rota leva só o id. Sem ela, a tela de pagamento manda voltar para
 * a lista. Tem nome de cliente e valores: a saída do Financeiro a apaga.
 */
let parcelaSelecionada: Parcela | null = null;

export function selecionarParcela(parcela: Parcela): void {
  parcelaSelecionada = parcela;
}

export function lerParcelaSelecionada(id: number | null): Parcela | null {
  return parcelaSelecionada?.id === id ? parcelaSelecionada : null;
}

export function esquecerParcelaSelecionada(): void {
  parcelaSelecionada = null;
}
