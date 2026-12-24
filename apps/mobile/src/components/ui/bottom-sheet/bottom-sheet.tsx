import type { ReactElement, ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { bottomInset, styles } from './bottom-sheet.styles';

export interface BottomSheetProps {
  readonly visible: boolean;
  readonly title: string;
  /** Voltar do Android e gesto de fechar do sistema. */
  readonly onClose: () => void;
  readonly children: ReactNode;
  /** Ocupa o lugar da folha no mesmo `Modal` (ex.: seletor de opção). */
  readonly fullScreen?: ReactElement;
}

/** Folha que sobe do rodapé sobre a tela escurecida (F28 D9 e D14). */
export function BottomSheet({
  visible,
  title,
  onClose,
  children,
  fullScreen,
}: BottomSheetProps): ReactElement {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      {fullScreen ?? (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.overlay}
        >
          <View accessibilityViewIsModal style={styles.card}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={[styles.content, bottomInset(insets)]}
            >
              <Text accessibilityRole="header" style={styles.title}>
                {title}
              </Text>
              {children}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      )}
    </Modal>
  );
}
