import { useCallback, useEffect, useState } from 'react';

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
import { type MovimentacaoFormulario, validarMovimentacao } from '@/validators/catalog-forms';

import { useAuthenticatedRequest } from './use-authenticated-request';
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

/**
 * Peça relida da API, para o saldo e o selo depois de movimentar. `null` enquanto
 * carrega ou quando a releitura falha: a tela não mostra número velho.
 */
export function useCurrentPart(peca: PecaMovimentada | null): PecaResumo | null {
  const { executar } = useAuthenticatedRequest();
  const [atual, setAtual] = useState<PecaResumo | null>(null);

  useEffect(() => {
    if (peca === null) {
      return;
    }
    void executar(
      (token, signal) => listarPecas({ q: peca.codigo, page: 0 }, token, signal),
      'peca',
    )
      .then((resultado) => {
        if (resultado.ok) {
          setAtual(resultado.valor.itens.find((item) => item.id === peca.id) ?? null);
        }
      })
      .catch(() => setAtual(null));
  }, [executar, peca]);

  return atual;
}

export interface MovementForm extends FormSubmit<MovimentacaoFormulario, Movimentacao> {
  /** Saldo relido após saída recusada; `null` quando não há número para mostrar. */
  readonly saldoDisponivel: number | null;
  /** O último envio bateu em outra gravação da mesma peça (409 sem campo). */
  readonly gravacaoSimultanea: boolean;
}

function isGravacaoSimultanea(erro: unknown): boolean {
  return erro instanceof ErroDeValidacaoError && erro.status === 409 && !erro.campos.length;
}

export function useMovementForm(peca: PecaMovimentada): MovementForm {
  const [saldoDisponivel, setSaldoDisponivel] = useState<number | null>(null);
  const [gravacaoSimultanea, setGravacaoSimultanea] = useState(false);
  const formulario = useFormSubmit<MovimentacaoFormulario, Movimentacao>({
    iniciais: { tipo: null, quantidade: '', motivo: '' },
    validar: validarMovimentacao,
    salvar: async ({ tipo, quantidade, motivo }, token, signal) => {
      setSaldoDisponivel(null);
      setGravacaoSimultanea(false);
      // A validação já barrou o envio sem tipo; aqui só estreita o tipo.
      const entrada: MovimentacaoEntrada = { tipo: tipo ?? 'ENTRADA', quantidade, motivo };
      try {
        return await registrarMovimentacao(peca.id, entrada, token, signal);
      } catch (erro) {
        if (isSaldoInsuficiente(erro)) {
          setSaldoDisponivel(await relerSaldo(peca, token, signal));
        }
        setGravacaoSimultanea(isGravacaoSimultanea(erro));
        throw erro;
      }
    },
  });
  return { ...formulario, saldoDisponivel, gravacaoSimultanea };
}
