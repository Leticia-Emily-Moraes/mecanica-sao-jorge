import type { ReactElement } from 'react';

import { LoadingCards } from '@/components/ui/loading-cards';
import { StateCard } from '@/components/ui/state-card';
import { useAnnounce } from '@/hooks/use-announce';
import { t } from '@/i18n/strings';

export interface GarageLoadErrorProps {
  readonly onRetry: () => void;
}

/** Carregando só a seção Garagem (A2): três esqueletos e a frase. */
export function GarageLoading(): ReactElement {
  useAnnounce(t('inicio.garagem.carregando'));

  return (
    <LoadingCards
      label={t('inicio.garagem.carregando')}
      count={3}
      density="compact"
      testID="garage-skeleton"
    />
  );
}

/** Erro só da seção Garagem: o resto do Início continua em pé. */
export function GarageLoadError({ onRetry }: GarageLoadErrorProps): ReactElement {
  useAnnounce(t('inicio.garagem.erro.anuncio'));

  return (
    <StateCard
      testID="garage-load-error"
      title={t('inicio.garagem.erro.titulo')}
      message={t('inicio.garagem.erro.mensagem')}
      action={{
        label: t('inicio.garagem.erro.tentar'),
        accessibilityLabel: t('inicio.garagem.erro.tentarRotulo'),
        onPress: onRetry,
      }}
    />
  );
}
