import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactElement } from 'react';

import { OrderDetailEditor } from '@/components/ordens/order-detail-editor';
import { OrderStatusAction } from '@/components/ordens/order-status-action';
import { InlineNotice } from '@/components/ui/inline-notice';
import { NotFoundState } from '@/components/ui/not-found-state';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import { StateView } from '@/components/ui/state-view';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatarNumeroDaOs } from '@/formatters/order-number';
import {
  formatarStatusDaOs,
  lerStatusDaRota,
  nomeDoStatusDaOs,
  tomDoStatusDaOs,
} from '@/formatters/os-status';
import { useOrderDetail } from '@/hooks/use-order-detail';
import { useOrderTransitions } from '@/hooks/use-order-transitions';
import { useRouteNotice } from '@/hooks/use-route-notice';
import { t } from '@/i18n/strings';
import { lerAviso, lerAvisoId, lerIdDaRota } from '@/navigation/route-params';

/**
 * Detalhe da OS (F28, D1–D7). Só o id vem da rota; tudo o que a tela mostra,
 * inclusive os totais, é a resposta da API.
 */
export default function OrdemDetalheScreen(): ReactElement {
  const router = useRouter();
  const parametros = useLocalSearchParams<{
    ordemId?: string;
    aviso?: string;
    avisoId?: string;
    statusNovo?: string;
  }>();
  const ordemId = lerIdDaRota(parametros.ordemId);
  const ordem = useOrderDetail(ordemId);
  const transicoes = useOrderTransitions(ordemId);
  const notice = useRouteNotice(lerAviso(parametros.aviso), lerAvisoId(parametros.avisoId));
  const statusNovo = lerStatusDaRota(parametros.statusNovo);
  const estado = ordem.estado;
  const situacaoDoStatus =
    transicoes.estado.tipo === 'sucesso'
      ? transicoes.estado.dados.length > 0
        ? 'disponivel'
        : 'semOpcoes'
      : transicoes.estado.tipo === 'erroConexao'
        ? 'erro'
        : 'carregando';

  const mensagemDoAviso =
    notice.aviso === 'descontoSalvo'
      ? t('os.desconto.sucesso')
      : notice.aviso === 'statusAlterado' && statusNovo !== null
        ? t('os.status.sucesso', { status: nomeDoStatusDaOs(statusNovo) })
        : null;

  function voltar(): void {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/ordens-servico');
    }
  }

  return (
    <>
      <ScreenHeader
        title={
          ordemId === null
            ? t('os.detalhe.titulo')
            : t('os.cartao.numero', { numero: formatarNumeroDaOs(ordemId) })
        }
        back={{ label: t('os.detalhe.voltar.rotulo'), onPress: voltar }}
        badge={
          estado.tipo === 'sucesso' ? (
            <StatusBadge
              label={formatarStatusDaOs(estado.dados.status)}
              tone={tomDoStatusDaOs(estado.dados.status)}
            />
          ) : undefined
        }
      />
      <ScreenContainer constrained>
        {estado.tipo === 'carregando' ? (
          <StateView state="loading" loadingLabel={t('os.detalhe.carregando')} />
        ) : null}

        {estado.tipo === 'erroConexao' ? (
          <StateView
            state="error"
            title={t('os.detalhe.erro.titulo')}
            message={t('app.erro.internet')}
            retryLabel={t('app.erro.tentarNovamente')}
            onRetry={ordem.tentarNovamente}
            secondaryLabel={t('os.detalhe.erro.voltar')}
            onSecondaryPress={voltar}
          />
        ) : null}

        {estado.tipo === 'naoEncontrado' ? (
          <NotFoundState
            title={t('os.detalhe.naoEncontrada.titulo')}
            message={t('os.detalhe.naoEncontrada.descricao')}
            actionLabel={t('os.detalhe.erro.voltar')}
            onAction={voltar}
          />
        ) : null}

        {estado.tipo === 'sucesso' ? (
          <OrderDetailEditor
            ordem={estado.dados}
            onRecarregar={ordem.atualizar}
            falhaAoAtualizar={ordem.falhaAoAtualizar || transicoes.falhaAoAtualizar}
            onEditarDesconto={() => router.push(`/ordens-servico/${estado.dados.id}/desconto`)}
            aviso={
              mensagemDoAviso === null ? undefined : (
                <InlineNotice
                  message={mensagemDoAviso}
                  onDismiss={notice.dispensar}
                  dismissLabel={t('comum.aviso.dispensar')}
                />
              )
            }
            acaoDeStatus={
              <OrderStatusAction
                situacao={situacaoDoStatus}
                onAlterar={() => router.push(`/ordens-servico/${estado.dados.id}/status`)}
                onTentarDeNovo={transicoes.tentarNovamente}
              />
            }
          />
        ) : null}
      </ScreenContainer>
    </>
  );
}
