import { useCallback, useState } from 'react';

import { ErroDeValidacaoError, RecursoNaoEncontradoError } from '@/services/api-errors';
import { SessaoExpiradaError } from '@/services/http-client';
import { listarPecas } from '@/services/parts-service';
import type { PecaResumo } from '@/services/parts-types';
import {
  listarMovimentacoes,
  type MovimentacaoEntrada,
  registrarMovimentacao,
} from '@/services/stock-movements-service';
import type { Movimentacao } from '@/services/stock-movements-types';
import { validarMovimentacao } from '@/validators/catalog-forms';

import { type FormSubmit, useFormSubmit } from './use-form-submit';
import { type ListarPagina, type PaginatedList, usePaginatedList } from './use-paginated-list';

const CHAVE_SALDO_INSUFICIENTE = 'movimentacao.form.quantidade.insuficiente';

/** `pecaId` nulo é rota inválida: termina em `naoEncontrado`, sem chamada. */
export function useStockHistory(pecaId: number | null): PaginatedList<Movimentacao> {
  const listar = useCallback<ListarPagina<Movimentacao>>(
    ({ page }, token, signal) =>
      pecaId === null
        ? Promise.reject(new RecursoNaoEncontradoError())
        : listarMovimentacoes(pecaId, page, token, signal),
    [pecaId],
  );
  return usePaginatedList(listar);
}

type PecaMovimentada = Pick<PecaResumo, 'id' | 'codigo'>;

function isSaldoInsuficiente(erro: unknown): boolean {
  return (
    erro instanceof ErroDeValidacaoError &&
    erro.campos.some((item) => item.chave === CHAVE_SALDO_INSUFICIENTE)
  );
}

/** O erro da API não traz o saldo: relê a peça pelo código. `null` quando não der. */
async function relerSaldo(
  peca: PecaMovimentada,
  token: string,
  signal: AbortSignal,
): Promise<number | null> {
  try {
    const pagina = await listarPecas({ q: peca.codigo, page: 0 }, token, signal);
    return pagina.itens.find((item) => item.id === peca.id)?.quantidadeEstoque ?? null;
  } catch (erro) {
    if (erro instanceof SessaoExpiradaError) {
      throw erro;
    }
    return null;
  }
}

export interface MovementForm extends FormSubmit<MovimentacaoEntrada, Movimentacao> {
  /** Saldo relido após saída recusada; `null` quando não há número para mostrar. */
  readonly saldoDisponivel: number | null;
}

export function useMovementForm(peca: PecaMovimentada): MovementForm {
  const [saldoDisponivel, setSaldoDisponivel] = useState<number | null>(null);
  const formulario = useFormSubmit<MovimentacaoEntrada, Movimentacao>({
    iniciais: { tipo: 'ENTRADA', quantidade: '', motivo: '' },
    validar: validarMovimentacao,
    salvar: async (valores, token, signal) => {
      setSaldoDisponivel(null);
      try {
        return await registrarMovimentacao(peca.id, valores, token, signal);
      } catch (erro) {
        if (isSaldoInsuficiente(erro)) {
          setSaldoDisponivel(await relerSaldo(peca, token, signal));
        }
        throw erro;
      }
    },
  });
  return { ...formulario, saldoDisponivel };
}
