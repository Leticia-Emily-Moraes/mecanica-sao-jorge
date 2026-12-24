import type { ReactElement } from 'react';

import { NotFoundState } from '@/components/ui/not-found-state';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import { t } from '@/i18n/strings';

export interface CatalogNotFoundProps {
  readonly title: string;
  readonly onBack: () => void;
}

/** Registro do catálogo que não está mais disponível, com o cabeçalho da tela. */
export function CatalogNotFound({ title, onBack }: CatalogNotFoundProps): ReactElement {
  return (
    <>
      <ScreenHeader title={title} back={{ label: t('catalogo.acao.voltar'), onPress: onBack }} />
      <ScreenContainer constrained>
        <NotFoundState
          title={t('catalogo.naoEncontrado.titulo')}
          message={t('catalogo.naoEncontrado.mensagem')}
          actionLabel={t('catalogo.naoEncontrado.voltar')}
          onAction={onBack}
        />
      </ScreenContainer>
    </>
  );
}
