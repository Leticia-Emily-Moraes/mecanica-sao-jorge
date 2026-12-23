import type { ReactElement } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import { t } from '@/i18n/strings';

import { styles, visual } from './list-footer.styles';

export interface ListFooterProps {
  readonly carregando: boolean;
  readonly falhou: boolean;
  readonly onTentar: () => void;
}

/** Fim de lista paginada: carregando mais, ou falha com nova tentativa. */
export function ListFooter({ carregando, falhou, onTentar }: ListFooterProps): ReactElement | null {
  if (carregando) {
    return (
      <View
        accessible
        accessibilityLabel={t('catalogo.lista.carregandoMais')}
        accessibilityLiveRegion="polite"
        style={styles.footer}
      >
        <ActivityIndicator color={visual.spinner} />
        <Text style={styles.text}>{t('catalogo.lista.carregandoMais')}</Text>
      </View>
    );
  }
  if (!falhou) {
    return null;
  }
  return (
    <View style={styles.footer}>
      <InlineAlert message={t('catalogo.lista.erroCarregarMais')} />
      <Button
        label={t('catalogo.acao.tentarNovamente')}
        onPress={onTentar}
        variant="outlineAccent"
      />
    </View>
  );
}
