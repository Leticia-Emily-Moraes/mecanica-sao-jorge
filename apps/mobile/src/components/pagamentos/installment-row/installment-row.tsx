import { memo, type ReactElement } from 'react';
import { Text, View } from 'react-native';

import { formatarMoeda } from '@/formatters/currency';
import { formatarDia, formatarDiaPorExtenso } from '@/formatters/order-date';
import { formatarNumeroDaOs } from '@/formatters/order-number';
import { type ChaveTexto, t } from '@/i18n/strings';
import type { ParcelaEmAberto, StatusParcelaEmAberto } from '@/services/parcelas-types';

import { statusStyles, styles } from './installment-row.styles';

const TEXTO_DO_STATUS: Readonly<Record<StatusParcelaEmAberto, ChaveTexto>> = {
  ATRASADO: 'inicio.pagamentos.status.atrasado',
  PARCIAL: 'inicio.pagamentos.status.parcial',
  PENDENTE: 'inicio.pagamentos.status.pendente',
};

export interface InstallmentRowProps {
  readonly parcela: ParcelaEmAberto;
  /** A primeira e a última linha fecham os cantos do cartão da lista. */
  readonly first: boolean;
  readonly last: boolean;
}

/** Uma parcela em aberto. Sem toque (abrir a parcela é da F43): não é botão. */
function Row({ parcela, first, last }: InstallmentRowProps): ReactElement {
  const numero = formatarNumeroDaOs(parcela.ordemServicoId);
  const valor = formatarMoeda(parcela.saldo);
  const status = t(TEXTO_DO_STATUS[parcela.status]);
  const parcelada = parcela.totalParcelas > 1;
  const trecho = { numero, parcela: parcela.numeroParcela, parcelas: parcela.totalParcelas };

  const visivel = t(
    parcelada ? 'inicio.pagamentos.linha.metaParcelada' : 'inicio.pagamentos.linha.meta',
    { ...trecho, data: formatarDia(parcela.vencimento) },
  );
  const falado = t(
    parcelada ? 'inicio.pagamentos.linha.faladoParcelada' : 'inicio.pagamentos.linha.falado',
    {
      ...trecho,
      cliente: parcela.clienteNome,
      data: formatarDiaPorExtenso(parcela.vencimento),
      valor,
      status,
    },
  );

  return (
    <View style={[styles.card, first && styles.first, last && styles.last]}>
      <View accessible accessibilityLabel={falado} style={[styles.row, !last && styles.divider]}>
        <View style={styles.main}>
          <Text style={styles.client}>{parcela.clienteNome}</Text>
          <Text style={styles.meta}>{visivel}</Text>
        </View>
        <View style={styles.side}>
          <Text style={[styles.amount, parcela.status === 'ATRASADO' && styles.overdue]}>
            {valor}
          </Text>
          <Text style={[styles.status, statusStyles[parcela.status]]}>{status}</Text>
        </View>
      </View>
    </View>
  );
}

export const InstallmentRow = memo(Row);
