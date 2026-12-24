import type { ReactElement } from 'react';

import { InfoCard, type InfoRow } from '@/components/ui/info-card';
import { formatarDia, formatarDiaDoInstante } from '@/formatters/order-date';
import { t } from '@/i18n/strings';
import type { OrdemDetalhe } from '@/services/order-detail-types';

export interface OrderSummaryCardProps {
  readonly ordem: OrdemDetalhe;
}

/** Resumo da OS (F28 D1): cliente, veículo, abertura, previsão e problema. */
export function OrderSummaryCard({ ordem }: OrderSummaryCardProps): ReactElement {
  const { placa, modelo } = ordem.veiculo;
  const rows: readonly InfoRow[] = [
    { label: t('os.detalhe.cliente'), value: ordem.cliente.nome },
    { label: t('os.detalhe.veiculo'), value: t('os.detalhe.veiculo.valor', { placa, modelo }) },
    { label: t('os.detalhe.abertaEm'), value: formatarDiaDoInstante(ordem.dataAbertura) },
    ordem.previsaoEntrega === null
      ? { label: t('os.detalhe.previsao'), value: t('os.cartao.semPrevisao'), muted: true }
      : { label: t('os.detalhe.previsao'), value: formatarDia(ordem.previsaoEntrega) },
    { label: t('os.detalhe.problema'), value: ordem.descricaoProblema },
  ];

  return <InfoCard rows={rows} layout="aligned" />;
}
