import { useCallback, useState } from 'react';

import { lerInteiro } from '@/formatters/decimal-input';
import type { OrdemDetalhe } from '@/services/order-detail-types';
import type { OpcaoDeItem, TipoDeItem } from '@/services/order-items-types';

import { type ErroDoItem, type ItemNaOs, useOrderItemMutations } from './use-order-item-mutations';

export type OperacaoDeItem = TipoDeItem | 'remocao';

export interface FormularioDeItem {
  readonly tipo: TipoDeItem;
  readonly opcao: OpcaoDeItem | null;
  readonly quantidade: string;
  readonly faltaEscolher: boolean;
  readonly quantidadeInvalida: boolean;
  readonly erro: ErroDoItem | null;
}

export interface FalhaDeItem {
  readonly operacao: OperacaoDeItem;
  readonly erro: ErroDoItem;
}

export interface OrderItemEditor {
  /** `null`: a folha de inclusão está fechada. */
  readonly formulario: FormularioDeItem | null;
  /** Item aguardando a confirmação de remoção. */
  readonly aRemover: ItemNaOs | null;
  /** Erro mostrado no topo do detalhe. */
  readonly falha: FalhaDeItem | null;
  readonly aviso: 'adicionado' | 'removido' | null;
  readonly ocupado: 'adicionando' | 'removendo' | null;
  /** Cresce a cada aviso ou erro que a tela precisa mostrar no topo. */
  readonly sinalDeTopo: number;
  readonly abrir: (tipo: TipoDeItem) => void;
  readonly fechar: () => void;
  readonly escolher: (opcao: OpcaoDeItem) => void;
  readonly alterarQuantidade: (texto: string) => void;
  readonly confirmar: () => void;
  readonly pedirRemocao: (item: ItemNaOs) => void;
  readonly desistirDaRemocao: () => void;
  readonly confirmarRemocao: () => void;
  readonly dispensarAviso: () => void;
}

const FORMULARIO_VAZIO = {
  opcao: null,
  quantidade: '1',
  faltaEscolher: false,
  quantidadeInvalida: false,
  erro: null,
} as const;

/** A OS saiu do status editável: não há o que corrigir no formulário. */
function deixouDeSerEditavel(erro: ErroDoItem): boolean {
  return erro.tipo === 'recusado' && erro.codigo === 'OS_STATUS_NAO_EDITAVEL';
}

/** Estado das ações de incluir e remover itens no detalhe da OS. */
export function useOrderItemEditor(ordem: OrdemDetalhe, recarregar: () => void): OrderItemEditor {
  const { ocupado, adicionar, remover, descartarTentativa } = useOrderItemMutations(ordem.id);
  const [formulario, setFormulario] = useState<FormularioDeItem | null>(null);
  const [aRemover, setARemover] = useState<ItemNaOs | null>(null);
  const [falha, setFalha] = useState<FalhaDeItem | null>(null);
  const [aviso, setAviso] = useState<OrderItemEditor['aviso']>(null);
  const [sinalDeTopo, setSinalDeTopo] = useState(0);

  const irAoTopo = useCallback((): void => setSinalDeTopo((sinal) => sinal + 1), []);

  const abrir = useCallback((tipo: TipoDeItem): void => {
    setFalha(null);
    setAviso(null);
    setFormulario({ tipo, ...FORMULARIO_VAZIO });
  }, []);

  function fechar(): void {
    if (ocupado !== null) {
      return;
    }
    // Sem confirmação, o item pode ter entrado: relê antes de a pessoa decidir.
    if (formulario?.erro?.tipo === 'semConfirmacao') {
      recarregar();
    }
    descartarTentativa();
    setFormulario(null);
  }

  function escolher(opcao: OpcaoDeItem): void {
    setFormulario((atual) => atual && { ...atual, opcao, faltaEscolher: false, erro: null });
  }

  function alterarQuantidade(quantidade: string): void {
    setFormulario(
      (atual) => atual && { ...atual, quantidade, quantidadeInvalida: false, erro: null },
    );
  }

  async function enviar(atual: FormularioDeItem): Promise<void> {
    const quantidade = lerInteiro(atual.quantidade);
    const faltaEscolher = atual.opcao === null;
    const quantidadeInvalida = quantidade === null || quantidade <= 0;
    if (atual.opcao === null || quantidade === null || quantidade <= 0) {
      setFormulario({ ...atual, faltaEscolher, quantidadeInvalida });
      return;
    }

    // A faixa da tentativa anterior sai: uma falha igual volta a ser anunciada.
    setFormulario({ ...atual, faltaEscolher, quantidadeInvalida, erro: null });
    const resultado = await adicionar(
      { tipo: atual.tipo, catalogoId: atual.opcao.id, quantidade },
      ordem,
    );
    if (resultado.tipo === 'ignorado') {
      return;
    }
    if (resultado.tipo === 'sucesso') {
      setFormulario(null);
      setAviso('adicionado');
      irAoTopo();
      recarregar();
      return;
    }
    if (deixouDeSerEditavel(resultado)) {
      setFormulario(null);
      setFalha({ operacao: atual.tipo, erro: resultado });
      irAoTopo();
      recarregar();
      return;
    }
    // O que foi digitado fica; a OS atrás da folha é atualizada.
    setFormulario(
      (aberto) =>
        aberto && {
          ...aberto,
          erro: resultado.tipo === 'quantidadeInvalida' ? null : resultado,
          quantidadeInvalida: resultado.tipo === 'quantidadeInvalida',
        },
    );
    if (resultado.tipo === 'recusado' || resultado.tipo === 'conflito') {
      recarregar();
    }
  }

  async function excluir(item: ItemNaOs): Promise<void> {
    const resultado = await remover(item);
    if (resultado.tipo === 'ignorado') {
      return;
    }
    if (resultado.tipo === 'sucesso') {
      setAviso('removido');
    } else {
      setFalha({ operacao: 'remocao', erro: resultado });
    }
    irAoTopo();
    recarregar();
  }

  return {
    formulario,
    aRemover,
    falha,
    aviso,
    ocupado,
    sinalDeTopo,
    abrir,
    fechar,
    escolher,
    alterarQuantidade,
    confirmar: () => {
      if (formulario !== null) {
        void enviar(formulario);
      }
    },
    pedirRemocao: (item) => {
      setFalha(null);
      setAviso(null);
      setARemover(item);
    },
    desistirDaRemocao: () => setARemover(null),
    confirmarRemocao: () => {
      if (aRemover !== null) {
        setARemover(null);
        void excluir(aRemover);
      }
    },
    dispensarAviso: () => setAviso(null),
  };
}
