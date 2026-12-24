import type { ReactElement, ReactNode } from 'react';

import { OrderItemRow } from '@/components/ordens/order-item-row';
import { OrderItemsSection } from '@/components/ordens/order-items-section';
import { OrderParcelsSection } from '@/components/ordens/order-parcels-section';
import { OrderSummaryCard } from '@/components/ordens/order-summary-card';
import { OrderTotalsCard } from '@/components/ordens/order-totals-card';
import { DetailScroll } from '@/components/ui/detail-scroll';
import { InlineAlert } from '@/components/ui/inline-alert';
import { osPermiteEdicao } from '@/formatters/os-status';
import type { ItemNaOs } from '@/hooks/use-order-item-mutations';
import { type ChaveTexto, t } from '@/i18n/strings';
import type { OrdemDetalhe } from '@/services/order-detail-types';
import type { StatusOs } from '@/services/orders-types';

export interface OrderDetailViewProps {
  readonly ordem: OrdemDetalhe;
  /** A releitura falhou; o que está na tela pode estar desatualizado. */
  readonly falhaAoAtualizar: boolean;
  /** Aviso de ação concluída, no topo (F28 T6). */
  readonly aviso?: ReactNode;
  /** "Alterar status", entre o resumo e os itens. */
  readonly acaoDeStatus?: ReactNode;
  /** "Adicionar serviço" e "Adicionar peça": só aparecem em OS editável. */
  readonly acaoDeServicos?: ReactNode;
  readonly acaoDePecas?: ReactNode;
  /** Sem ele, ou em OS não editável, os itens não têm lixeira. */
  readonly onRemover?: (item: ItemNaOs) => void;
  /** Item com o diálogo de remoção aberto. */
  readonly itemEmConfirmacao?: ItemNaOs | null;
  /** Há uma gravação em andamento. */
  readonly bloqueado?: boolean;
  readonly sinalDeTopo?: number;
  /** "Editar" do desconto: só em OS editável e com ao menos um item. */
  readonly onEditarDesconto?: () => void;
}

/** Aviso do topo nas OS que não aceitam mais mudança nos itens. */
const AVISO_DO_STATUS: Partial<Record<StatusOs, ChaveTexto>> = {
  FINALIZADA: 'os.detalhe.finalizada.aviso',
  ENTREGUE: 'os.detalhe.entregue.aviso',
  CANCELADA: 'os.detalhe.cancelada.avisoSemMotivo',
};

/** Conteúdo do detalhe da OS (F28 D1, D4, D6 e D7), de cima para baixo. */
export function OrderDetailView({
  ordem,
  falhaAoAtualizar,
  aviso,
  acaoDeStatus,
  acaoDeServicos,
  acaoDePecas,
  onRemover,
  itemEmConfirmacao = null,
  bloqueado = false,
  sinalDeTopo,
  onEditarDesconto,
}: OrderDetailViewProps): ReactElement {
  const editavel = osPermiteEdicao(ordem.status);
  const temItem = ordem.itensServico.length > 0 || ordem.itensPecas.length > 0;
  const avisoDoStatus = AVISO_DO_STATUS[ordem.status];

  function linha(item: ItemNaOs): ReactElement {
    return (
      <OrderItemRow
        key={item.id}
        nome={item.nome}
        quantidade={item.quantidade}
        valor={item.valor}
        subtotal={item.subtotal}
        onRemover={editavel && onRemover ? () => onRemover(item) : undefined}
        bloqueado={bloqueado}
        confirmando={itemEmConfirmacao?.tipo === item.tipo && itemEmConfirmacao.id === item.id}
      />
    );
  }

  return (
    <DetailScroll gap="compact" sinalDeTopo={sinalDeTopo}>
      {aviso}
      {falhaAoAtualizar ? <InlineAlert message={t('os.detalhe.erroAtualizar')} flush /> : null}
      {avisoDoStatus === undefined ? null : (
        <InlineAlert message={t(avisoDoStatus)} tone="info" flush />
      )}
      <OrderSummaryCard ordem={ordem} />
      {acaoDeStatus}
      <OrderItemsSection
        title={t('os.detalhe.servicos')}
        note={t('os.detalhe.valorCongelado')}
        emptyMessage={t(editavel ? 'os.detalhe.servicos.vazio' : 'os.detalhe.servicos.vazioFinal')}
        action={editavel ? acaoDeServicos : undefined}
      >
        {ordem.itensServico.map((item) =>
          linha({
            tipo: 'servico',
            id: item.id,
            nome: item.nome,
            quantidade: item.quantidade,
            valor: item.valorCobrado,
            subtotal: item.subtotal,
          }),
        )}
      </OrderItemsSection>
      <OrderItemsSection
        title={t('os.detalhe.pecas')}
        emptyMessage={t(editavel ? 'os.detalhe.pecas.vazio' : 'os.detalhe.pecas.vazioFinal')}
        action={editavel ? acaoDePecas : undefined}
      >
        {ordem.itensPecas.map((item) =>
          linha({
            tipo: 'peca',
            id: item.id,
            nome: item.nome,
            quantidade: item.quantidade,
            valor: item.valorUnitarioCobrado,
            subtotal: item.subtotal,
          }),
        )}
      </OrderItemsSection>
      <OrderTotalsCard
        subtotalServicos={ordem.subtotalServicos}
        subtotalPecas={ordem.subtotalPecas}
        desconto={ordem.desconto}
        valorTotal={ordem.valorTotal}
        onEditarDesconto={editavel && temItem ? onEditarDesconto : undefined}
      />
      <OrderParcelsSection status={ordem.status} />
    </DetailScroll>
  );
}
