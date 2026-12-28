import type { ReactElement } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { StateIllustration } from '@/components/ui/state-illustration';
import { useAnnounce } from '@/hooks/use-announce';
import { t } from '@/i18n/strings';

import { styles, visual } from './section-error.styles';

/** Falha de carga dentro de uma aba: cabeçalho, abas e barra continuam na tela. */
export function SectionError({ onTentar }: { readonly onTentar: () => void }): ReactElement {
  const titulo = t('fin.comum.erroTitulo');
  const texto = t('fin.comum.erroTexto');
  const tentar = t('fin.comum.tentarNovamente');
  useAnnounce(`${titulo}. ${texto}`);

  return (
    <View style={styles.container}>
      <StateIllustration
        icon="cloud-offline-outline"
        title={titulo}
        message={texto}
        titleGap={visual.titleGap}
        messageGap={visual.messageGap}
        titleIsHeader
      />
      <View style={styles.action}>
        <Button label={tentar} onPress={onTentar} />
      </View>
    </View>
  );
}
