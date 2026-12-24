import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { ListCard } from '@/components/ui/list-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatarMoeda } from '@/formatters/currency';
import { formatarDia } from '@/formatters/order-date';
import { formatarNumeroDaOs } from '@/formatters/order-number';
import { formatarStatusDaOs, tomDoStatusDaOs } from '@/formatters/os-status';
import { t } from '@/i18n/strings';
import type { OrdemResumo } from '@/services/orders-types';

import { styles } from './order-card.styles';

export interface OrderCardProps {
  readonly ordem: OrdemResumo;
  readonly onAbrir: (id: number) => void;
}

/** Cartão de OS da lista (F28). O toque abre o detalhe. */
export function OrderCard({ ordem, onAbrir }: OrderCardProps): ReactElement {
  const numero = formatarNumeroDaOs(ordem.id);
  const status = formatarStatusDaOs(ordem.status);
  const total = formatarMoeda(ordem.valorTotal);
  const { placa, modelo } = ordem.veiculo;
  const dia = ordem.previsaoEntrega === null ? null : formatarDia(ordem.previsaoEntrega);
  const semPrevisao = t('os.cartao.semPrevisao');

  return (
    <ListCard
      accessibilityLabel={t('os.cartao.rotulo', {
        numero,
        status,
        cliente: ordem.cliente.nome,
        modelo,
        placa,
        previsao: dia === null ? semPrevisao : t('os.cartao.previsao', { data: dia }),
        total,
      })}
      accessibilityHint={t('os.lista.cartao.dica')}
      onPress={() => onAbrir(ordem.id)}
    >
      <View style={styles.header}>
        <Text style={styles.number}>{t('os.cartao.numero', { numero })}</Text>
        <StatusBadge label={status} tone={tomDoStatusDaOs(ordem.status)} />
      </View>
      <Text style={styles.client}>{ordem.cliente.nome}</Text>
      <View style={styles.footer}>
        <Text style={styles.support}>{`${placa} ${modelo} · ${dia ?? semPrevisao}`}</Text>
        <Text style={styles.total}>{total}</Text>
      </View>
    </ListCard>
  );
}
