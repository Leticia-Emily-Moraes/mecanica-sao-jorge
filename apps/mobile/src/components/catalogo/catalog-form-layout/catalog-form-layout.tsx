import type { ReactElement, ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import type { DiscardChangesGuard } from '@/hooks/use-discard-changes-guard';
import { t } from '@/i18n/strings';

import { bottomPadding, styles } from './catalog-form-layout.styles';

export interface CatalogFormLayoutProps {
  readonly title: string;
  readonly onBack: () => void;
  readonly guarda: DiscardChangesGuard;
  readonly children: ReactNode;
  /** Ações presas à base da tela; sem ele, as ações vão junto do conteúdo. */
  readonly footer?: ReactNode;
}

/** Formulário do catálogo: cabeçalho, conteúdo que sobe com o teclado e descarte. */
export function CatalogFormLayout({
  title,
  onBack,
  guarda,
  children,
  footer,
}: CatalogFormLayoutProps): ReactElement {
  const insets = useSafeAreaInsets();

  return (
    <>
      <ScreenHeader title={title} back={{ label: t('catalogo.acao.voltar'), onPress: onBack }} />
      <ScreenContainer constrained>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[styles.content, !footer && bottomPadding(insets.bottom)]}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
          {footer ? (
            <View style={[styles.footer, bottomPadding(insets.bottom)]}>{footer}</View>
          ) : null}
        </KeyboardAvoidingView>
      </ScreenContainer>
      <ConfirmDialog
        visible={guarda.dialogoVisivel}
        stacked
        title={t('comum.descartar.titulo')}
        message={t('comum.descartar.mensagem')}
        closeLabel={t('comum.botaoFechar.rotulo')}
        cancelLabel={t('comum.descartar.continuar')}
        confirmLabel={t('comum.descartar.confirmar')}
        onCancel={guarda.continuarEditando}
        onConfirm={guarda.descartar}
      />
    </>
  );
}
