import { criarPeca, listarPecas, type PecaEntrada } from '@/services/parts-service';
import type { Peca, PecaResumo } from '@/services/parts-types';
import { validarPeca } from '@/validators/catalog-forms';

import { type FormSubmit, useFormSubmit } from './use-form-submit';
import { type PaginatedList, usePaginatedList } from './use-paginated-list';

export function usePartList(): PaginatedList<PecaResumo> {
  return usePaginatedList(listarPecas);
}

const PECA_VAZIA: PecaEntrada = {
  nome: '',
  codigo: '',
  custo: '',
  precoVenda: '',
  quantidadeInicial: '',
  estoqueMinimo: '',
};

/** Só cadastro: a edição espera a decisão sobre a origem do custo atual (B2 do PRD). */
export function useNewPartForm(): FormSubmit<PecaEntrada, Peca> {
  return useFormSubmit<PecaEntrada, Peca>({
    iniciais: PECA_VAZIA,
    validar: validarPeca,
    salvar: criarPeca,
  });
}
