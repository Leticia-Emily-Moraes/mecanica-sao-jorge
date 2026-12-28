import { lerDecimal } from '@/formatters/decimal-input';
import { diaDigitadoParaIso } from '@/formatters/order-date';
import { ErroDeValidacaoError } from '@/services/api-errors';
import { criarLancamento } from '@/services/financeiro-service';
import {
  type LancamentoCriado,
  type TipoLancamento,
  TIPOS_DE_LANCAMENTO,
} from '@/services/financeiro-types';
import { DESCRICAO_MAXIMA, type LancamentoValores, validarLancamento } from '@/validators/entry-form';

import { type FormSubmit, useFormSubmit } from './use-form-submit';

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

export type EntryForm = FormSubmit<LancamentoValores, LancamentoCriado>;

/** Lançamento manual: um envio por vez, sem reenvio automático. */
export function useEntryForm(): EntryForm {
  return useFormSubmit<LancamentoValores, LancamentoCriado>({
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
        );
      } catch (erro) {
        throw comChaves(erro);
      }
    },
  });
}
