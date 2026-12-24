import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import type { ReactElement } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CloseButton } from '@/components/ui/close-button';

import { sheetInsets, styles, visual } from './picker-sheet.styles';

export interface PickerOption {
  readonly id: number;
  readonly label: string;
}

export interface PickerPanelProps {
  readonly title: string;
  readonly closeLabel: string;
  readonly options: readonly PickerOption[];
  readonly selectedId: number | null;
  readonly onSelect: (id: number) => void;
  readonly onClose: () => void;
  /** Campo de busca acima da lista. */
  readonly header?: ReactElement;
  /** O que aparece quando não há opção: carregando, vazio ou erro. */
  readonly empty?: ReactElement;
  readonly footer?: ReactElement;
  readonly onEndReached?: () => void;
}

/**
 * Conteúdo do seletor: título, busca e lista virtualizada. Sem `Modal`, para
 * caber dentro de um já aberto (o iOS não empilha dois).
 */
export function PickerPanel({
  title,
  closeLabel,
  options,
  selectedId,
  onSelect,
  onClose,
  header,
  empty,
  footer,
  onEndReached,
}: PickerPanelProps): ReactElement {
  const insets = useSafeAreaInsets();

  return (
    <View accessibilityViewIsModal style={[styles.sheet, sheetInsets(insets)]}>
      {/* A folha é clara: sem isto os ícones brancos do cabeçalho petro somem. */}
      <StatusBar style="dark" />
      <View style={styles.titleRow}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <CloseButton label={closeLabel} onPress={onClose} />
      </View>
      {header}
      <FlatList
        data={options}
        keyExtractor={(option) => String(option.id)}
        keyboardShouldPersistTaps="handled"
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={empty}
        ListFooterComponent={footer}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="radio"
            accessibilityLabel={item.label}
            accessibilityState={{ checked: item.id === selectedId }}
            onPress={() => onSelect(item.id)}
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}
          >
            <Text style={styles.optionLabel}>{item.label}</Text>
            {item.id === selectedId ? (
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Ionicons name="checkmark" size={visual.iconSize} color={visual.iconColor} />
              </View>
            ) : null}
          </Pressable>
        )}
      />
    </View>
  );
}
