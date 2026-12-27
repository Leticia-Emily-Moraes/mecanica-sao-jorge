import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactElement } from 'react';

import { EntryDetails } from '@/components/financeiro/entry-details';
import { DetailScroll } from '@/components/ui/detail-scroll';
import { InlineAlert } from '@/components/ui/inline-alert';
import { NotFoundState } from '@/components/ui/not-found-state';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import { StateView } from '@/components/ui/state-view';
import { useEntry } from '@/hooks/use-entry';
import { useFocusOnMount } from '@/hooks/use-focus-on-mount';
import { t } from '@/i18n/strings';
import { lerIdDaRota } from '@/navigation/route-params';

/** Detalhe do lançamento (F43, FD1 a FD5). Só o id vem da rota; não há editar. */
export default function LancamentoScreen(): ReactElement {
  const router = useRouter();
  const parametros = useLocalSearchParams<{ lancamentoId?: string }>();
  const lancamento = useEntry(lerIdDaRota(parametros.lancamentoId));
  const { estado } = lancamento;
  const erroRef = useFocusOnMount(estado.tipo === 'erroConexao');
  const naoEncontradoRef = useFocusOnMount(estado.tipo === 'naoEncontrado');

  function voltar(): void {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/financeiro');
    }
  }

  return (
    <>
      <ScreenHeader
        title={t('fin.detalhe.titulo')}
        back={{ label: t('fin.comum.voltar'), onPress: voltar }}
      />
      <ScreenContainer constrained>
        {estado.tipo === 'carregando' ? (
          <StateView state="loading" loadingLabel={t('fin.detalhe.carregando')} />
        ) : null}

        {estado.tipo === 'erroConexao' ? (
          <StateView
            state="error"
            title={t('fin.comum.erroTitulo')}
            message={t('fin.comum.erroTexto')}
            retryLabel={t('fin.comum.tentarNovamente')}
            onRetry={lancamento.tentarNovamente}
            secondaryLabel={t('fin.detalhe.voltarLista')}
            onSecondaryPress={voltar}
            titleRef={erroRef}
          />
        ) : null}

        {estado.tipo === 'naoEncontrado' ? (
          <NotFoundState
            icon="document-text-outline"
            title={t('fin.detalhe.naoEncontradoTitulo')}
            message={t('fin.detalhe.naoEncontradoTexto')}
            actionLabel={t('fin.detalhe.voltarLista')}
            onAction={voltar}
            titleRef={naoEncontradoRef}
          />
        ) : null}

        {estado.tipo === 'sucesso' ? (
          <DetailScroll gap="compact">
            {lancamento.falhaAoAtualizar ? (
              <InlineAlert message={t('fin.lancamentos.erroAtualizar')} />
            ) : null}
            <EntryDetails
              lancamento={estado.dados}
              onAbrirOs={(id) => router.push(`/ordens-servico/${id}`)}
            />
          </DetailScroll>
        ) : null}
      </ScreenContainer>
    </>
  );
}
