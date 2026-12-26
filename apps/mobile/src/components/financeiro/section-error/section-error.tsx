import type { ReactElement } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { EmptyCard } from '@/components/ui/empty-card';
import { useAnnounce } from '@/hooks/use-announce';
import { t } from '@/i18n/strings';

import { styles } from './section-error.styles';

/** Falha de carga dentro de uma aba: cabeçalho, abas e barra continuam na tela. */
export function SectionError({ onTentar }: { readonly onTentar: () => void }): ReactElement {
  const titulo = t('fin.comum.erroTitulo');
  const texto = t('fin.comum.erroTexto');
  useAnnounce(`${titulo}. ${texto}`);

  return (
    <View style={styles.container}>
      <EmptyCard title={titulo} message={texto} />
      <Button label={t('fin.comum.tentarNovamente')} onPress={onTentar} variant="secondary" />
    </View>
  );
}
