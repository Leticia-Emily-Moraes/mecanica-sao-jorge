import { Ionicons } from '@expo/vector-icons';
import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { formatarMoeda } from '@/formatters/currency';
import { t } from '@/i18n/strings';

import { styles, visual } from './order-item-row.styles';

export interface OrderItemRowProps {
  readonly nome: string;
  readonly quantidade: number;
  /** Valor unitário congelado na venda. */
  readonly valor: number;
  /** Subtotal calculado pela API. */
  readonly subtotal: number;
}

/**
 * Item de serviço ou peça da OS. O texto é um bloco só para o leitor de tela;
 * o cadeado é decorativo, o "valor congelado" é dito no rótulo.
 */
export function OrderItemRow({
  nome,
  quantidade,
  valor,
  subtotal,
}: OrderItemRowProps): ReactElement {
  const unitario = formatarMoeda(valor);
  const total = formatarMoeda(subtotal);

  return (
    <View testID="order-item-row" style={styles.card}>
      <View
        accessible
        accessibilityLabel={t('os.detalhe.item.rotulo', {
          nome,
          quantidade,
          valor: unitario,
          subtotal: total,
        })}
        style={styles.content}
      >
        <View style={styles.texts}>
          <Text style={styles.name}>{nome}</Text>
          <View style={styles.calc}>
            <Text style={styles.support}>
              {t('os.detalhe.item.calculo', { quantidade, valor: unitario })}
            </Text>
            <Ionicons name="lock-closed-outline" size={visual.lockSize} color={visual.lockColor} />
          </View>
        </View>
        <Text style={styles.total}>{total}</Text>
      </View>
    </View>
  );
}
