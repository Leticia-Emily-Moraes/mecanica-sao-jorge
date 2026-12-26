import type { ReactElement } from 'react';

import { StatusBadge, type StatusTone } from '@/components/ui/status-badge';
import type { ChaveTexto } from '@/i18n/strings';
import { t } from '@/i18n/strings';
import type { StatusParcela } from '@/services/parcelas-types';

const APRESENTACAO: Readonly<
  Record<StatusParcela, { readonly chave: ChaveTexto; readonly tone: StatusTone }>
> = {
  ATRASADO: { chave: 'fin.status.atrasada', tone: 'parcelOverdue' },
  PARCIAL: { chave: 'fin.status.parcial', tone: 'parcelPartial' },
  PENDENTE: { chave: 'fin.status.pendente', tone: 'parcelPending' },
  PAGO: { chave: 'fin.status.paga', tone: 'parcelPaid' },
};

export function textoDoStatus(status: StatusParcela): string {
  return t(APRESENTACAO[status].chave);
}

/** Selo da parcela com o status que a API devolveu; o app não o calcula. */
export function ParcelStatusBadge({ status }: { readonly status: StatusParcela }): ReactElement {
  return <StatusBadge label={textoDoStatus(status)} tone={APRESENTACAO[status].tone} />;
}
