import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import { t } from '@/i18n/strings';

export interface OrderStatusActionProps {
  /** Situação da busca dos próximos status. */
  readonly situacao: 'carregando' | 'disponivel' | 'semOpcoes' | 'erro';
  readonly onAlterar: () => void;
  readonly onTentarDeNovo: () => void;
}

/**
 * "Alterar status" no detalhe (F28 D1 e T6). Sem próximo status não há ação;
 * se a busca das opções falhar, a pessoa pode repetir sem sair do detalhe.
 */
export function OrderStatusAction({
  situacao,
  onAlterar,
  onTentarDeNovo,
}: OrderStatusActionProps): ReactElement | null {
  switch (situacao) {
    case 'disponivel':
      return (
        <Button label={t('os.detalhe.alterarStatus')} onPress={onAlterar} variant="secondary" />
      );
    case 'erro':
      return (
        <>
          <InlineAlert message={t('os.status.erro.carregar')} flush />
          <Button
            label={t('app.erro.tentarNovamente')}
            onPress={onTentarDeNovo}
            variant="secondary"
          />
        </>
      );
    default:
      return null;
  }
}
