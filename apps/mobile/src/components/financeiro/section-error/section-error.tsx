import type { ReactElement } from 'react';

import { StateCard } from '@/components/ui/state-card';
import { useAnnounce } from '@/hooks/use-announce';
import { t } from '@/i18n/strings';

/** Falha de carga dentro de uma aba: cabeçalho, abas e barra continuam na tela. */
export function SectionError({ onTentar }: { readonly onTentar: () => void }): ReactElement {
  const titulo = t('fin.comum.erroTitulo');
  const texto = t('fin.comum.erroTexto');
  const tentar = t('fin.comum.tentarNovamente');
  useAnnounce(`${titulo}. ${texto}`);

  return (
    <StateCard
      title={titulo}
      message={texto}
      action={{ label: tentar, accessibilityLabel: tentar, onPress: onTentar }}
    />
  );
}
