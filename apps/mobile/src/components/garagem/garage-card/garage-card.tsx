import { Ionicons } from '@expo/vector-icons';
import type { ReactElement, ReactNode, Ref } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useFocusRing } from '@/theme/use-focus-ring';

import { styles, visual } from './garage-card.styles';

export interface GarageCardProps {
  /** `carro` é vaga ocupada ou veículo; `livre` mostra o "P". */
  readonly icon: 'carro' | 'livre';
  /** Linha pequena de cima. */
  readonly overline: string;
  readonly title: string;
  readonly badge?: ReactNode;
  readonly onPress: () => void;
  /** O cartão é uma parada só do leitor de tela: a frase completa vem aqui. */
  readonly accessibilityLabel: string;
  /** Para devolver o foco ao cartão que abriu um fluxo. */
  readonly triggerRef?: Ref<View>;
}

/** Cartão tocável da garagem (F53): quadrado do ícone, duas linhas e selo no fim. */
export function GarageCard({
  icon,
  overline,
  title,
  badge,
  onPress,
  accessibilityLabel,
  triggerRef,
}: GarageCardProps): ReactElement {
  const { focusRingStyle, onFocus, onBlur } = useFocusRing();

  return (
    <View style={[styles.ring, focusRingStyle]}>
      <Pressable
        ref={triggerRef}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onFocus={onFocus}
        onBlur={onBlur}
        onPress={onPress}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.icon, icon === 'carro' ? styles.iconCar : styles.iconFree]}
        >
          {icon === 'carro' ? (
            <Ionicons name="car-outline" size={visual.iconSize} color={visual.iconColor} />
          ) : (
            <Text style={styles.freeLetter}>{visual.freeLetter}</Text>
          )}
        </View>
        <View style={styles.texts}>
          <Text style={styles.overline}>{overline}</Text>
          <Text style={styles.title}>{title}</Text>
        </View>
        {badge}
      </Pressable>
    </View>
  );
}
