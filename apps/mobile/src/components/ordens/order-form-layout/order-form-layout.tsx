import type { ReactElement, ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import { t } from '@/i18n/strings';

import { bottomPadding, styles } from './order-form-layout.styles';

export interface OrderFormLayoutProps {
  readonly title: string;
  readonly onBack: () => void;
  readonly children: ReactNode;
  /** Ações presas à base da tela. */
  readonly footer?: ReactNode;
}

/** Tela de formulário da OS (F28 T1, T3 e D11): conteúdo rola, ações ficam na base. */
export function OrderFormLayout({
  title,
  onBack,
  children,
  footer,
}: OrderFormLayoutProps): ReactElement {
  const insets = useSafeAreaInsets();

  return (
    <>
      <ScreenHeader
        title={title}
        back={{ label: t('os.detalhe.voltar.rotulo'), onPress: onBack }}
      />
      <ScreenContainer constrained>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
          {footer === undefined ? null : (
            <View style={[styles.footer, bottomPadding(insets.bottom)]}>{footer}</View>
          )}
        </KeyboardAvoidingView>
      </ScreenContainer>
    </>
  );
}
