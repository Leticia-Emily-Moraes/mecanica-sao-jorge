import { useState } from 'react';

import { lerDecimal } from '@/formatters/decimal-input';
import { diaDigitadoParaIso } from '@/formatters/order-date';
import {
  CHAVE_IDEMPOTENCIA_REUTILIZADA,
  ErroDeValidacaoError,
  RegraDeNegocioError,
} from '@/services/api-errors';
import { criarLancamento } from '@/services/financeiro-service';
import {
  type LancamentoCriado,
  type TipoLancamento,
  TIPOS_DE_LANCAMENTO,
} from '@/services/financeiro-types';
import {
  DESCRICAO_MAXIMA,
  type LancamentoValores,
  validarLancamento,
} from '@/validators/entry-form';

import { type FormSubmit, useFormSubmit } from './use-form-submit';
import { useIdempotencyKey } from './use-idempotency-key';

export { DESCRICAO_MAXIMA, type LancamentoValores, type TipoLancamento, TIPOS_DE_LANCAMENTO };

/** A API responde 400 com `chave: null`: o campo diz qual texto do app mostrar. */
const CHAVE_POR_CAMPO: Readonly<Record<string, string>> = {
  tipo: 'fin.manual.erroTipo',
  valor: 'fin.manual.erroValor',
  descricao: 'fin.manual.erroDescricao',
  // O app só envia dia que existe: o que resta a API recusar é data futura.
  data: 'fin.manual.erroDataFutura',
};

function comChaves(erro: unknown): unknown {
  if (!(erro instanceof ErroDeValidacaoError)) {
    return erro;
  }
  const campos = erro.campos.map(({ campo, chave }) => ({
    campo,
    chave: chave ?? CHAVE_POR_CAMPO[campo] ?? null,
  }));
  return new ErroDeValidacaoError(erro.status, campos, erro.conflito, erro.codigo);
}

export interface EntryForm extends FormSubmit<LancamentoValores, LancamentoCriado> {
  /** Uma tentativa anterior já gravou o lançamento, com outros dados. */
  readonly jaRegistrado: boolean;
}

/** Lançamento manual: um envio por vez; toda tentativa repete a chave de idempotência. */
export function useEntryForm(): EntryForm {
  const [jaRegistrado, setJaRegistrado] = useState(false);
  const chave = useIdempotencyKey();
  const form = useFormSubmit<LancamentoValores, LancamentoCriado>({
    iniciais: { tipo: '', valor: '', descricao: '', data: '' },
    validar: validarLancamento,
    salvar: async ({ tipo, valor, descricao, data }, token, signal) => {
      try {
        // `validar` já barrou os vazios: as conversões abaixo não falham.
        return await criarLancamento(
          {
            tipo: tipo as TipoLancamento,
            valor: lerDecimal(valor) as number,
            descricao: descricao.trim(),
            data: diaDigitadoParaIso(data) as string,
          },
          token,
          signal,
          chave,
        );
      } catch (erro) {
        if (erro instanceof RegraDeNegocioError && erro.codigo === CHAVE_IDEMPOTENCIA_REUTILIZADA) {
          setJaRegistrado(true);
        }
        throw comChaves(erro);
      }
    },
  });
  return { ...form, jaRegistrado };
}
