import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactElement } from 'react';

import { OrderFormLayout } from '@/components/ordens/order-form-layout';
import { OrderStatusView } from '@/components/ordens/order-status-view';
import { NotFoundState } from '@/components/ui/not-found-state';
import { StateView } from '@/components/ui/state-view';
import { useOrderStatusForm } from '@/hooks/use-order-status-form';
import { t } from '@/i18n/strings';
import { lerIdDaRota, parametrosDeAviso } from '@/navigation/route-params';

/** "Alterar status" da OS (F28 T1–T9). Só as opções que a API informa são oferecidas. */
export default function OrdemStatusScreen(): ReactElement {
  const router = useRouter();
  const parametros = useLocalSearchParams<{ ordemId?: string }>();
  const ordemId = lerIdDaRota(parametros.ordemId);
  const form = useOrderStatusForm(ordemId, (statusNovo) => {
    router.dismissTo({
      pathname: '/ordens-servico/[ordemId]',
      params: { ordemId: String(ordemId), ...parametrosDeAviso('statusAlterado'), statusNovo },
    });
  });
  const ordem = form.ordem.estado;
  const transicoes = form.transicoes.estado;

  function sair(): void {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/ordens-servico');
    }
  }

  if (ordemId !== null && ordem.tipo === 'sucesso' && transicoes.tipo === 'sucesso') {
    return (
      <OrderStatusView
        ordemId={ordemId}
        status={ordem.dados.status}
        opcoes={transicoes.dados}
        escolha={form.escolha}
        cancelando={form.cancelando}
        salvando={form.salvando}
        erro={form.erro}
        falhaAoAtualizar={form.ordem.falhaAoAtualizar || form.transicoes.falhaAoAtualizar}
        onEscolher={form.escolher}
        onConfirmar={form.confirmar}
        onVoltarAsOpcoes={form.voltarAsOpcoes}
        onSair={sair}
      />
    );
  }

  const naoEncontrada = ordem.tipo === 'naoEncontrado' || transicoes.tipo === 'naoEncontrado';
  const semConexao = ordem.tipo === 'erroConexao' || transicoes.tipo === 'erroConexao';

  return (
    <OrderFormLayout title={t('os.status.titulo')} onBack={sair}>
      {naoEncontrada ? (
        <NotFoundState
          title={t('os.detalhe.naoEncontrada.titulo')}
          message={t('os.detalhe.naoEncontrada.descricao')}
          actionLabel={t('os.status.voltar')}
          onAction={sair}
        />
      ) : semConexao ? (
        <StateView
          state="error"
          title={t('os.status.erro.carregar')}
          message={t('app.erro.internet')}
          retryLabel={t('app.erro.tentarNovamente')}
          onRetry={() => {
            form.ordem.tentarNovamente();
            form.transicoes.tentarNovamente();
          }}
          secondaryLabel={t('os.status.voltar')}
          onSecondaryPress={sair}
        />
      ) : (
        <StateView state="loading" loadingLabel={t('os.status.carregando')} />
      )}
    </OrderFormLayout>
  );
}
