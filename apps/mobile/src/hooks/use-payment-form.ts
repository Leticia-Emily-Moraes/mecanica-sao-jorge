import { useCallback, useState } from 'react';

import { lerDecimal } from '@/formatters/decimal-input';
import { diaDigitadoParaIso, formatarDia, hojeNaOficina } from '@/formatters/order-date';
import { ErroDeValidacaoError, RegraDeNegocioError } from '@/services/api-errors';
import { registrarPagamento } from '@/services/parcelas-service';
import {
  FORMAS_DE_PAGAMENTO,
  type FormaDePagamento,
  type Pagamento,
} from '@/services/parcelas-types';
import { type PagamentoValores, validarPagamento } from '@/validators/payment-form';

import { type FormSubmit, useFormSubmit } from './use-form-submit';

export { FORMAS_DE_PAGAMENTO, type FormaDePagamento, type PagamentoValores };

/** A API responde 400 com `chave: null`: o campo diz qual texto do app mostrar. */
const CHAVE_POR_CAMPO: Readonly<Record<string, string>> = {
  valor: 'fin.pagamento.erroValor',
  formaPagamento: 'fin.pagamento.erroForma',
  // O app só envia dia que existe: o que resta a API recusar é data futura.
  data: 'fin.pagamento.erroDataFutura',
};

export type RecusaDaRegra = {
  readonly codigo: string | null;
  readonly mensagem: string;
};

export interface PaymentForm extends FormSubmit<PagamentoValores, Pagamento> {
  /** 422 do último envio; some quando o valor muda ou há novo envio. */
  readonly regra: RecusaDaRegra | null;
}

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

/** Registro de pagamento: um envio por vez, sem reenvio automático. */
export function usePaymentForm(parcelaId: number): PaymentForm {
  const [regra, setRegra] = useState<RecusaDaRegra | null>(null);
  const form = useFormSubmit<PagamentoValores, Pagamento>({
    iniciais: { valor: '', formaPagamento: '', data: formatarDia(hojeNaOficina()) },
    validar: validarPagamento,
    salvar: async ({ valor, formaPagamento, data }, token, signal) => {
      try {
        // `validar` já barrou os três vazios: as conversões abaixo não falham.
        return await registrarPagamento(
          parcelaId,
          {
            valor: lerDecimal(valor) as number,
            formaPagamento: formaPagamento as FormaDePagamento,
            data: diaDigitadoParaIso(data) as string,
          },
          token,
          signal,
        );
      } catch (erro) {
        if (erro instanceof RegraDeNegocioError) {
          setRegra({ codigo: erro.codigo, mensagem: erro.mensagemDaApi });
        }
        throw comChaves(erro);
      }
    },
  });
  const { alterar: alterarCampo, enviar: enviarFormulario } = form;

  const alterar = useCallback<PaymentForm['alterar']>(
    (campo, valor) => {
      if (campo === 'valor') {
        setRegra(null);
      }
      alterarCampo(campo, valor);
    },
    [alterarCampo],
  );

  const enviar = useCallback<PaymentForm['enviar']>(
    (alteracoes) => {
      setRegra(null);
      return enviarFormulario(alteracoes);
    },
    [enviarFormulario],
  );

  return { ...form, alterar, enviar, regra };
}
