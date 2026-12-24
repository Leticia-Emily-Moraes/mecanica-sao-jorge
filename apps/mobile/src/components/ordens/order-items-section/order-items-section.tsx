import { Ionicons } from '@expo/vector-icons';
import type { ReactElement, ReactNode } from 'react';
import { Text, View } from 'react-native';

import { EmptyCard } from '@/components/ui/empty-card';

import { styles, visual } from './order-items-section.styles';

export interface OrderItemsSectionProps {
  readonly title: string;
  /** Aviso de valor congelado, sob o título. */
  readonly note?: string;
  readonly emptyMessage: string;
  /** Linhas dos itens; lista vazia mostra `emptyMessage`. */
  readonly children: readonly ReactElement[];
  /** Ação da seção, depois dos itens (ausente quando a OS não aceita mudança). */
  readonly action?: ReactNode;
}

/** Grupo "Serviços" ou "Peças" do detalhe da OS (F28 D1 e D4). */
export function OrderItemsSection({
  title,
  note,
  emptyMessage,
  children,
  action,
}: OrderItemsSectionProps): ReactElement {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {note === undefined ? null : (
        <View style={styles.note}>
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Ionicons name="lock-closed-outline" size={visual.lockSize} color={visual.lockColor} />
          </View>
          <Text style={styles.noteText}>{note}</Text>
        </View>
      )}
      {children.length === 0 ? <EmptyCard message={emptyMessage} /> : children}
      {action}
    </View>
  );
}
