import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { ParcelStatusBadge, textoDoStatus } from '@/components/financeiro/parcel-status-badge';
import { Button } from '@/components/ui/button';
import { ListCard } from '@/components/ui/list-card';
import { formatarMoeda } from '@/formatters/currency';
import { formatarDia } from '@/formatters/order-date';
import { formatarNumeroDaOs } from '@/formatters/order-number';
import { t } from '@/i18n/strings';
import type { Parcela } from '@/services/parcelas-types';

import { styles } from './parcel-card.styles';

export interface ParcelCardProps {
  readonly parcela: Parcela;
  readonly onRegistrar: (parcela: Parcela) => void;
}

/** Cartão da parcela: o corpo é lido de uma vez; a única ação é o botão, sem editar. */
export function ParcelCard({ parcela, onRegistrar }: ParcelCardProps): ReactElement {
  const numero = formatarNumeroDaOs(parcela.ordemServicoId);
  const posicao = { parcela: parcela.numeroParcela, parcelas: parcela.totalParcelas };
  const data = formatarDia(parcela.vencimento);
  const valor = formatarMoeda(parcela.valorPrevisto);
  const pago = formatarMoeda(parcela.valorPago);
  const saldo = formatarMoeda(parcela.saldo);

  return (
    <ListCard
      accessibilityLabel={t('fin.parcelas.falado', {
        cliente: parcela.clienteNome,
        numero,
        ...posicao,
        data,
        valor,
        pago,
        saldo,
        status: textoDoStatus(parcela.status),
      })}
      footer={
        parcela.status === 'PAGO' ? undefined : (
          <Button
            label={t('fin.parcelas.registrar')}
            accessibilityLabel={t('fin.parcelas.registrarRotulo', { ...posicao, numero })}
            variant="secondary"
            onPress={() => onRegistrar(parcela)}
          />
        )
      }
    >
      <View style={styles.header}>
        <View style={styles.texts}>
          <Text style={styles.title}>{t('fin.parcelas.titulo', { numero, ...posicao })}</Text>
          <Text style={styles.support}>{parcela.clienteNome}</Text>
          <Text style={styles.support}>{t('fin.parcelas.vencimento', { data })}</Text>
        </View>
        <ParcelStatusBadge status={parcela.status} />
      </View>
      <View style={styles.amount}>
        <Text style={styles.support}>{t('fin.parcelas.valorPrevisto')}</Text>
        <Text style={styles.value}>{valor}</Text>
      </View>
      <Text style={styles.support}>{t('fin.parcelas.saldo', { pago, saldo })}</Text>
    </ListCard>
  );
}
