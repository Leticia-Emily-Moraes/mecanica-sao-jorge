import { escreverDecimal } from '@/formatters/decimal-input';
import {
  atualizarServico,
  criarServico,
  listarServicos,
  type ServicoEntrada,
} from '@/services/service-catalog-service';
import type { Servico } from '@/services/service-catalog-types';
import { validarServico } from '@/validators/catalog-forms';

import { type FormSubmit, useFormSubmit } from './use-form-submit';
import { type PaginatedList, usePaginatedList } from './use-paginated-list';

export function useServiceList(): PaginatedList<Servico> {
  return usePaginatedList(listarServicos);
}

export type ValoresDoServico = ServicoEntrada & { readonly ativo: boolean };

/**
 * `servico` nulo cadastra; com item, edita. A API não tem `GET /servicos/{id}`:
 * a edição parte do item da lista, lido uma vez na montagem.
 */
export function useServiceForm(servico: Servico | null): FormSubmit<ValoresDoServico, Servico> {
  return useFormSubmit<ValoresDoServico, Servico>({
    iniciais: {
      nome: servico?.nome ?? '',
      valorPadraoMaoObra: escreverDecimal(servico?.valorPadraoMaoObra ?? null),
      tempoEstimadoHoras: escreverDecimal(servico?.tempoEstimadoHoras ?? null),
      ativo: servico?.ativo ?? true,
    },
    validar: validarServico,
    salvar: (valores, token, signal) =>
      servico === null
        ? criarServico(valores, token, signal)
        : atualizarServico(servico.id, valores, token, signal),
  });
}
