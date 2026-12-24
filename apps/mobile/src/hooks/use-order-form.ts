import { useCallback, useState } from 'react';

import { diaDigitadoParaIso, hojeNaOficina, mascararDia } from '@/formatters/order-date';
import { ErroDeValidacaoError } from '@/services/api-errors';
import { criarOrdem } from '@/services/orders-service';
import type { ClienteDaOs, OrdemCriada } from '@/services/orders-types';
import { validarNovaOrdem, type ValoresDaOs } from '@/validators/order-form';

import { type FormSubmit, useFormSubmit } from './use-form-submit';

const VAZIO: ValoresDaOs = {
  clienteId: null,
  veiculoId: null,
  descricaoProblema: '',
  previsaoEntrega: '',
};

const CHAVE_DATA_PASSADA_DA_API = 'os.form.previsaoEntrega.passada';

/** Traduz os erros por campo da API para as chaves da tela. */
function paraAsChavesDaTela(erro: unknown): unknown {
  if (!(erro instanceof ErroDeValidacaoError)) {
    return erro;
  }
  const campos = erro.campos.map(({ campo, chave }) => ({
    campo,
    chave:
      chave === CHAVE_DATA_PASSADA_DA_API
        ? 'os.criar.erro.previsaoPassada'
        : 'os.criar.erro.campoRecusado',
  }));
  return new ErroDeValidacaoError(erro.status, campos, erro.conflito);
}

async function enviarOrdem(
  valores: ValoresDaOs,
  token: string,
  signal: AbortSignal,
): Promise<OrdemCriada> {
  const { clienteId, veiculoId, descricaoProblema, previsaoEntrega } = valores;
  const previsao = diaDigitadoParaIso(previsaoEntrega);
  if (clienteId === null || veiculoId === null || previsao === null) {
    throw new Error('Formulário enviado sem validação.');
  }
  try {
    return await criarOrdem(
      {
        clienteId,
        veiculoId,
        descricaoProblema: descricaoProblema.trim(),
        previsaoEntrega: previsao,
      },
      token,
      signal,
    );
  } catch (erro) {
    throw paraAsChavesDaTela(erro);
  }
}

export interface OrderForm extends FormSubmit<ValoresDaOs, OrdemCriada> {
  readonly cliente: ClienteDaOs | null;
  /** Trocar o cliente limpa o veículo. */
  readonly escolherCliente: (cliente: ClienteDaOs) => void;
  readonly escolherVeiculo: (veiculoId: number) => void;
  readonly escreverDescricao: (texto: string) => void;
  readonly escreverPrevisao: (texto: string) => void;
}

/** Criação de OS. O que se digita vive só neste estado: nada vai para disco nem log. */
export function useOrderForm(): OrderForm {
  const form = useFormSubmit<ValoresDaOs, OrdemCriada>({
    iniciais: VAZIO,
    validar: (valores) => validarNovaOrdem(valores, hojeNaOficina()),
    salvar: enviarOrdem,
  });
  const [cliente, setCliente] = useState<ClienteDaOs | null>(null);
  const { alterar } = form;
  const clienteAtual = form.valores.clienteId;

  const escolherCliente = useCallback(
    (escolhido: ClienteDaOs): void => {
      setCliente(escolhido);
      if (escolhido.id !== clienteAtual) {
        alterar('veiculoId', null);
        alterar('clienteId', escolhido.id);
      }
    },
    [alterar, clienteAtual],
  );
  const escolherVeiculo = useCallback(
    (veiculoId: number): void => alterar('veiculoId', veiculoId),
    [alterar],
  );
  const escreverDescricao = useCallback(
    (texto: string): void => alterar('descricaoProblema', texto),
    [alterar],
  );
  const escreverPrevisao = useCallback(
    (texto: string): void => alterar('previsaoEntrega', mascararDia(texto)),
    [alterar],
  );

  return {
    ...form,
    cliente,
    escolherCliente,
    escolherVeiculo,
    escreverDescricao,
    escreverPrevisao,
  };
}
