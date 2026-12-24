import type { ReactElement, ReactNode } from 'react';

import { OrderItemRow } from '@/components/ordens/order-item-row';
import { OrderItemsSection } from '@/components/ordens/order-items-section';
import { OrderSummaryCard } from '@/components/ordens/order-summary-card';
import { OrderTotalsCard } from '@/components/ordens/order-totals-card';
import { DetailScroll } from '@/components/ui/detail-scroll';
import { InlineAlert } from '@/components/ui/inline-alert';
import { osPermiteEdicao } from '@/formatters/os-status';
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
}: OrderDetailViewProps): ReactElement {
  const editavel = osPermiteEdicao(ordem.status);
  const avisoDoStatus = AVISO_DO_STATUS[ordem.status];

  return (
    <DetailScroll gap="compact">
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
      >
        {ordem.itensServico.map((item) => (
          <OrderItemRow
            key={item.id}
            nome={item.nome}
            quantidade={item.quantidade}
            valor={item.valorCobrado}
            subtotal={item.subtotal}
          />
        ))}
      </OrderItemsSection>
      <OrderItemsSection
        title={t('os.detalhe.pecas')}
        emptyMessage={t(editavel ? 'os.detalhe.pecas.vazio' : 'os.detalhe.pecas.vazioFinal')}
      >
        {ordem.itensPecas.map((item) => (
          <OrderItemRow
            key={item.id}
            nome={item.nome}
            quantidade={item.quantidade}
            valor={item.valorUnitarioCobrado}
            subtotal={item.subtotal}
          />
        ))}
      </OrderItemsSection>
      <OrderTotalsCard
        subtotalServicos={ordem.subtotalServicos}
        subtotalPecas={ordem.subtotalPecas}
        desconto={ordem.desconto}
        valorTotal={ordem.valorTotal}
      />
    </DetailScroll>
  );
}
