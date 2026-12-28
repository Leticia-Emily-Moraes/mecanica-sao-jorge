import { useLocalSearchParams, useRouter } from 'expo-router';
import { type ReactElement, useState } from 'react';

import { EntriesSection } from '@/components/financeiro/entries-section';
import { ParcelsSection } from '@/components/financeiro/parcels-section';
import { InlineNotice } from '@/components/ui/inline-notice';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import type { Parcela } from '@/hooks/use-parcel-list';
import { useRouteNotice } from '@/hooks/use-route-notice';
import { t } from '@/i18n/strings';
import { lerAviso, lerAvisoId } from '@/navigation/route-params';
import { selecionarParcela } from '@/navigation/selected-parcel';

type Aba = 'parcelas' | 'lancamentos';

/** Financeiro (F43): parcelas por status e lançamentos por período. */
export default function FinanceiroScreen(): ReactElement {
  const router = useRouter();
  const parametros = useLocalSearchParams<{ aviso?: string; avisoId?: string }>();
  const notice = useRouteNotice(lerAviso(parametros.aviso), lerAvisoId(parametros.avisoId));
  const [aba, setAba] = useState<Aba>('parcelas');

  function registrar(parcela: Parcela): void {
    selecionarParcela(parcela);
    router.push(`/financeiro/parcelas/${parcela.id}/pagamento`);
  }

  function montarAviso(mensagem: string): ReactElement {
    return (
      <InlineNotice
        tone="successOutline"
        message={mensagem}
        onDismiss={notice.dispensar}
        dismissLabel={t('comum.aviso.dispensar')}
      />
    );
  }

  // Cada aba desenha o aviso dentro da própria lista, com o mesmo respiro do resto.
  const avisoDeLancamento =
    notice.aviso === 'lancamentoRegistrado' ? montarAviso(t('fin.lancamentos.registrado')) : null;
  const avisoDeParcela =
    notice.aviso === 'pagamentoRegistrado'
      ? montarAviso(t('fin.parcelas.pagamentoRegistrado'))
      : avisoDeLancamento;

  return (
    <>
      <ScreenHeader
        title={t('fin.tela.titulo')}
        user={{ label: t('cabecalho.usuario.rotulo'), onPress: () => router.push('/perfil') }}
      />
      <ScreenContainer constrained>
        <SegmentedControl<Aba>
          kind="tab"
          label={t('fin.abas.rotulo')}
          options={[
            { value: 'parcelas', label: t('fin.abas.parcelas') },
            { value: 'lancamentos', label: t('fin.abas.lancamentos') },
          ]}
          value={aba}
          onChange={setAba}
        />
        {aba === 'parcelas' ? (
          <ParcelsSection onRegistrar={registrar} aviso={avisoDeParcela} />
        ) : (
          <EntriesSection
            aviso={avisoDeLancamento}
            onNovo={() => router.push('/financeiro/lancamentos/novo')}
            onAbrir={(lancamento) => router.push(`/financeiro/lancamentos/${lancamento.id}`)}
          />
        )}
      </ScreenContainer>
    </>
  );
}
