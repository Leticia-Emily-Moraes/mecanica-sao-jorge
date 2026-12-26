import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactElement } from 'react';

import { ParcelsSection } from '@/components/financeiro/parcels-section';
import { InlineNotice } from '@/components/ui/inline-notice';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import type { Parcela } from '@/hooks/use-parcel-list';
import { useRouteNotice } from '@/hooks/use-route-notice';
import { t } from '@/i18n/strings';
import { lerAviso, lerAvisoId } from '@/navigation/route-params';
import { selecionarParcela } from '@/navigation/selected-parcel';

/** Financeiro (F43): parcelas por status e a porta do registro de pagamento. */
export default function FinanceiroScreen(): ReactElement {
  const router = useRouter();
  const parametros = useLocalSearchParams<{ aviso?: string; avisoId?: string }>();
  const notice = useRouteNotice(lerAviso(parametros.aviso), lerAvisoId(parametros.avisoId));

  function registrar(parcela: Parcela): void {
    selecionarParcela(parcela);
    router.push(`/financeiro/parcelas/${parcela.id}/pagamento`);
  }

  return (
    <>
      <ScreenHeader
        title={t('fin.tela.titulo')}
        user={{ label: t('cabecalho.usuario.rotulo'), onPress: () => router.push('/perfil') }}
      />
      <ScreenContainer constrained>
        {notice.aviso === 'pagamentoRegistrado' ? (
          <InlineNotice
            message={t('fin.parcelas.pagamentoRegistrado')}
            onDismiss={notice.dispensar}
            dismissLabel={t('comum.aviso.dispensar')}
          />
        ) : null}
        <ParcelsSection onRegistrar={registrar} />
      </ScreenContainer>
    </>
  );
}
