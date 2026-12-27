import { Ionicons } from '@expo/vector-icons';
import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { iconByTone, labelStyleByTone, styles, toneStyle, visual } from './status-badge.styles';

/** `neutral` é o selo de status ainda sem desenho próprio: contorno e o nome do status. */
export type StatusTone =
  | 'osOpen'
  | 'osAnalysis'
  | 'osWaitingPart'
  | 'osFinished'
  | 'osCanceled'
  | 'inProgress'
  | 'success'
  | 'neutral'
  | 'filled'
  | 'lowStock'
  | 'active'
  | 'inactive'
  | 'parcelOverdue'
  | 'parcelPartial'
  | 'parcelPending'
  | 'parcelPaid';

export interface StatusBadgeProps {
  /** Texto do status; o selo nunca depende só da cor para dizer o que é. */
  readonly label: string;
  readonly tone: StatusTone;
}

/** Selo de status: ordem de serviço, situação do serviço e estoque baixo (F36, com ícone). */
export function StatusBadge({ label, tone }: StatusBadgeProps): ReactElement {
  const icon = iconByTone[tone];
  return (
    <View testID="status-badge" style={[styles.badge, toneStyle[tone]]}>
      {icon === undefined ? null : (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Ionicons name={icon.name} size={visual.iconSize} color={icon.color} />
        </View>
      )}
      <Text style={[styles.label, labelStyleByTone[tone]]}>{label}</Text>
    </View>
  );
}
