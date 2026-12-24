import { Ionicons } from '@expo/vector-icons';
import type { ReactElement } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CloseButton } from '@/components/ui/close-button';

import { sheetInsets, styles, visual } from './picker-sheet.styles';

export interface PickerOption {
  readonly id: number;
  readonly label: string;
}

export interface PickerSheetProps {
  readonly visible: boolean;
  readonly title: string;
  readonly closeLabel: string;
  readonly options: ReadonlyArray<PickerOption>;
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
 * Lista de opções em tela cheia, virtualizada, para escolher um item. O F28 não
 * desenha o seletor aberto; segue as superfícies e o X de fechar do app.
 */
export function PickerSheet({
  visible,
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
}: PickerSheetProps): ReactElement {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View accessibilityViewIsModal style={[styles.sheet, sheetInsets(insets)]}>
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
    </Modal>
  );
}
