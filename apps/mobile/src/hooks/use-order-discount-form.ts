import { useRef, useState } from 'react';

import { excedeSoma } from '@/formatters/currency';
import { escreverValor, lerDecimal } from '@/formatters/decimal-input';
import {
  ErroDeValidacaoError,
  RegraDeNegocioError,
  RequisicaoCanceladaError,
} from '@/services/api-errors';
import { obterOrdem } from '@/services/order-detail-service';
import type { OrdemDetalhe } from '@/services/order-detail-types';
import { aplicarDesconto } from '@/services/order-discount-service';

import { useAuthenticatedRequest } from './use-authenticated-request';
import { useOrderDetail } from './use-order-detail';
import type { Resource } from './use-resource';

export type ErroDoDesconto =
  | 'invalido'
  | 'acimaDoMaximo'
  /** Outra gravação passou na frente. */
  | 'conflito'
  | 'falha';

export interface OrderDiscountForm {
  readonly ordem: Resource<OrdemDetalhe>;
  readonly texto: string;
  readonly erro: ErroDoDesconto | null;
  readonly salvando: boolean;
  /** A API recusou: o status da OS não aceita mais mudança. */
  readonly bloqueado: boolean;
  readonly alterar: (texto: string) => void;
  readonly salvar: () => void;
}

/**
 * Formulário do desconto, uma gravação por vez. A validação local só evita a
 * ida à API; o desconto gravado e o total são sempre os do servidor.
 */
export function useOrderDiscountForm(
  ordemId: number | null,
  onSalvo: () => void,
): OrderDiscountForm {
  const ordem = useOrderDetail(ordemId);
  const { executar } = useAuthenticatedRequest();
  const [digitado, setDigitado] = useState<string | null>(null);
  const [erro, setErro] = useState<ErroDoDesconto | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);
  const gravando = useRef(false);

  const dados = ordem.estado.tipo === 'sucesso' ? ordem.estado.dados : null;
  const texto = digitado ?? (dados === null ? '' : escreverValor(dados.desconto));

  async function gravar(id: number, desconto: number): Promise<void> {
    const resposta = await executar(
      (token, signal) => aplicarDesconto(id, desconto, token, signal),
      'desconto',
    );
    if (resposta.ok) {
      onSalvo();
      return;
    }
    const falha = resposta.erro;
    if (falha instanceof RequisicaoCanceladaError) {
      return;
    }
    // A resposta pode ter se perdido depois de gravar: a OS diz o que ficou.
    const releitura = await executar(
      (token, signal) => obterOrdem(id, token, signal),
      'releitura',
    );
    if (releitura.ok && releitura.valor.desconto === desconto) {
      onSalvo();
      return;
    }
    gravando.current = false;
    setSalvando(false);
    ordem.atualizar();
    if (falha instanceof RegraDeNegocioError && falha.codigo === 'OS_DESCONTO_MAIOR_QUE_ITENS') {
      setErro('acimaDoMaximo');
    } else if (falha instanceof ErroDeValidacaoError && falha.status === 409) {
      if (falha.codigo === 'OS_STATUS_NAO_EDITAVEL') {
        setBloqueado(true);
      } else {
        setErro('conflito');
      }
    } else if (
      falha instanceof ErroDeValidacaoError &&
      falha.campos.some(({ campo }) => campo === 'desconto')
    ) {
      setErro('invalido');
    } else {
      setErro('falha');
    }
  }

  function salvar(): void {
    if (dados === null || gravando.current) {
      return;
    }
    // Campo vazio vale zero; `lerDecimal` recusa negativo e terceira casa.
    const desconto = texto.trim() === '' ? 0 : lerDecimal(texto);
    if (desconto === null) {
      setErro('invalido');
      return;
    }
    if (excedeSoma(desconto, dados.subtotalServicos, dados.subtotalPecas)) {
      setErro('acimaDoMaximo');
      return;
    }
    gravando.current = true;
    setSalvando(true);
    setErro(null);
    void gravar(dados.id, desconto);
  }

  return {
    ordem,
    texto,
    erro,
    salvando,
    bloqueado,
    alterar: (novo) => {
      setDigitado(novo);
      setErro(null);
    },
    salvar,
  };
}
