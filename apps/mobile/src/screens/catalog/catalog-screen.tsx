import { useLocalSearchParams, useRouter } from 'expo-router';
import { type ReactElement, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { PartsSection } from '@/components/catalogo/parts-section';
import { ServicesSection } from '@/components/catalogo/services-section';
import { InlineNotice } from '@/components/ui/inline-notice';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useRouteNotice } from '@/hooks/use-route-notice';
import { type ChaveTexto, t } from '@/i18n/strings';
import {
  guardarSecaoDoCatalogo,
  lerSecaoDoCatalogo,
  type SecaoDoCatalogo,
} from '@/navigation/catalog-section';
import { type AvisoDeSucesso, lerAviso, lerAvisoId } from '@/navigation/route-params';

const TEXTO_DO_AVISO: Partial<Record<AvisoDeSucesso, ChaveTexto>> = {
  servicoCadastrado: 'catalogo.servicos.cadastrado',
  servicoAtualizado: 'catalogo.servicos.atualizado',
  pecaCadastrada: 'catalogo.pecas.cadastrada',
};

export default function CatalogoScreen(): ReactElement {
  const router = useRouter();
  const parametros = useLocalSearchParams<{ aviso?: string; avisoId?: string }>();
  const { aviso, dispensar } = useRouteNotice(
    lerAviso(parametros.aviso),
    lerAvisoId(parametros.avisoId),
  );
  const [secao, setSecao] = useState<SecaoDoCatalogo>(lerSecaoDoCatalogo);
  const chaveDoAviso = aviso === null ? undefined : TEXTO_DO_AVISO[aviso];

  function trocarSecao(nova: SecaoDoCatalogo): void {
    guardarSecaoDoCatalogo(nova);
    setSecao(nova);
    AccessibilityInfo.announceForAccessibility(
      t('catalogo.secao.anuncio', { secao: t(`catalogo.secao.${nova}`) }),
    );
  }

  return (
    <>
      <ScreenHeader
        title={t('catalogo.tela.titulo')}
        user={{ label: t('cabecalho.usuario.rotulo'), onPress: () => router.push('/perfil') }}
      />
      <ScreenContainer constrained>
        {chaveDoAviso === undefined ? null : (
          <InlineNotice
            message={t(chaveDoAviso)}
            onDismiss={dispensar}
            dismissLabel={t('comum.botaoFechar.rotulo')}
          />
        )}
        <SegmentedControl<SecaoDoCatalogo>
          label={t('catalogo.secao.rotulo')}
          kind="tab"
          value={secao}
          onChange={trocarSecao}
          options={[
            { value: 'servicos', label: t('catalogo.secao.servicos') },
            { value: 'pecas', label: t('catalogo.secao.pecas') },
          ]}
        />
        {secao === 'servicos' ? <ServicesSection /> : <PartsSection />}
      </ScreenContainer>
    </>
  );
}
