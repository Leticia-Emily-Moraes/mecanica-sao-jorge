import { Ionicons } from '@expo/vector-icons';
import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { IconButton } from '@/components/ui/icon-button';
import { formatarMoeda } from '@/formatters/currency';
import { useRestoreFocusOnClose } from '@/hooks/use-restore-focus-on-close';
import { t } from '@/i18n/strings';

import { styles, visual } from './order-item-row.styles';

export interface OrderItemRowProps {
  readonly nome: string;
  readonly quantidade: number;
  /** Valor unitário congelado na venda. */
  readonly valor: number;
  /** Subtotal calculado pela API. */
  readonly subtotal: number;
  /** Ausente quando a OS não aceita mais mudança: não há lixeira. */
  readonly onRemover?: () => void;
  readonly bloqueado?: boolean;
  /** O diálogo de remoção deste item está aberto. */
  readonly confirmando?: boolean;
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
  onRemover,
  bloqueado = false,
  confirmando = false,
}: OrderItemRowProps): ReactElement {
  const unitario = formatarMoeda(valor);
  const total = formatarMoeda(subtotal);
  const lixeira = useRestoreFocusOnClose(confirmando);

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
      {onRemover === undefined ? null : (
        <IconButton
          icon="trash-outline"
          tone="danger"
          accessibilityLabel={t('os.detalhe.item.remover.rotulo', { item: nome })}
          onPress={onRemover}
          disabled={bloqueado}
          triggerRef={lixeira}
        />
      )}
    </View>
  );
}
