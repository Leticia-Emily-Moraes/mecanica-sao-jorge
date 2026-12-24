import { useState } from 'react';

import type { OrdemDetalhe } from '@/services/order-detail-types';
import type { ErroDaTroca } from '@/services/order-status-types';
import type { StatusOs } from '@/services/orders-types';

import { useChangeOrderStatus } from './use-change-order-status';
import { useOrderDetail } from './use-order-detail';
import { useOrderTransitions } from './use-order-transitions';
import type { Resource } from './use-resource';

export type { ErroDaTroca } from '@/services/order-status-types';

export interface OrderStatusForm {
  readonly ordem: Resource<OrdemDetalhe>;
  readonly transicoes: Resource<readonly StatusOs[]>;
  /** `null` também quando a escolha deixou de ser uma opção válida. */
  readonly escolha: StatusOs | null;
  readonly escolher: (status: StatusOs) => void;
  /** Passo de confirmação do cancelamento. */
  readonly cancelando: boolean;
  readonly voltarAsOpcoes: () => void;
  readonly confirmar: () => void;
  readonly salvando: boolean;
  readonly erro: ErroDaTroca | null;
}

/** Fluxo de "Alterar status": escolher, confirmar (duas vezes para cancelar) e gravar. */
export function useOrderStatusForm(
  id: number | null,
  aoAlterar: (status: StatusOs) => void,
): OrderStatusForm {
  const ordem = useOrderDetail(id);
  const transicoes = useOrderTransitions(id);
  const { salvando, alterar } = useChangeOrderStatus(id);
  const [marcada, setMarcada] = useState<StatusOs | null>(null);
  const [cancelando, setCancelando] = useState(false);
  const [erro, setErro] = useState<ErroDaTroca | null>(null);

  const opcoes = transicoes.estado.tipo === 'sucesso' ? transicoes.estado.dados : [];
  const escolha = marcada !== null && opcoes.includes(marcada) ? marcada : null;

  function escolher(status: StatusOs): void {
    setErro(null);
    setMarcada(status);
  }

  function voltarAsOpcoes(): void {
    setErro(null);
    setCancelando(false);
  }

  async function gravar(status: StatusOs): Promise<void> {
    setErro(null);
    const resultado = await alterar(status);
    switch (resultado.tipo) {
      case 'sucesso':
        aoAlterar(status);
        return;
      case 'ignorada':
        return;
      case 'naoEncontrada':
        // A releitura responde 404 e a tela passa a "não encontrada".
        ordem.atualizar();
        return;
      case 'falha':
        setErro(resultado);
        return;
      default:
        // Recusa ou disputa: as opções e o status podem ter mudado.
        setErro(resultado);
        setCancelando(false);
        ordem.atualizar();
        transicoes.atualizar();
    }
  }

  function confirmar(): void {
    if (escolha === null) {
      setErro({ tipo: 'escolhaObrigatoria' });
      return;
    }
    if (escolha === 'CANCELADA' && !cancelando) {
      setErro(null);
      setCancelando(true);
      return;
    }
    void gravar(escolha);
  }

  return {
    ordem,
    transicoes,
    escolha,
    escolher,
    cancelando: cancelando && escolha === 'CANCELADA',
    voltarAsOpcoes,
    confirmar,
    salvando,
    erro,
  };
}
