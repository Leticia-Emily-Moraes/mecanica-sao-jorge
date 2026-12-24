import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactElement } from 'react';

import { OrderDiscountView } from '@/components/ordens/order-discount-view';
import { OrderFormLayout } from '@/components/ordens/order-form-layout';
import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import { NotFoundState } from '@/components/ui/not-found-state';
import { StateView } from '@/components/ui/state-view';
import { formatarNumeroDaOs } from '@/formatters/order-number';
import { osPermiteEdicao } from '@/formatters/os-status';
import { useOrderDiscountForm } from '@/hooks/use-order-discount-form';
import { t } from '@/i18n/strings';
import { lerIdDaRota, parametrosDeAviso } from '@/navigation/route-params';

/** Desconto da OS (F28 D11). Só o id vem da rota. */
export default function OrdemDescontoScreen(): ReactElement {
  const router = useRouter();
  const parametros = useLocalSearchParams<{ ordemId?: string }>();
  const ordemId = lerIdDaRota(parametros.ordemId);
  const form = useOrderDiscountForm(ordemId, () => {
    router.dismissTo({
      pathname: '/ordens-servico/[ordemId]',
      params: { ordemId: String(ordemId), ...parametrosDeAviso('descontoSalvo') },
    });
  });
  const estado = form.ordem.estado;

  function sair(): void {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/ordens-servico');
    }
  }

  const editavel =
    estado.tipo === 'sucesso' && !form.bloqueado && osPermiteEdicao(estado.dados.status);
  if (estado.tipo === 'sucesso' && editavel) {
    return (
      <OrderDiscountView
        ordem={estado.dados}
        texto={form.texto}
        erro={form.erro}
        salvando={form.salvando}
        onAlterar={form.alterar}
        onSalvar={form.salvar}
        onSair={sair}
      />
    );
  }

  return (
    <OrderFormLayout
      title={
        ordemId === null
          ? t('os.detalhe.titulo')
          : t('os.desconto.titulo', { numero: formatarNumeroDaOs(ordemId) })
      }
      onBack={sair}
    >
      {estado.tipo === 'carregando' ? (
        <StateView state="loading" loadingLabel={t('os.detalhe.carregando')} />
      ) : null}
      {estado.tipo === 'erroConexao' ? (
        <StateView
          state="error"
          title={t('os.detalhe.erro.titulo')}
          message={t('app.erro.internet')}
          retryLabel={t('app.erro.tentarNovamente')}
          onRetry={form.ordem.tentarNovamente}
          secondaryLabel={t('os.status.voltar')}
          onSecondaryPress={sair}
        />
      ) : null}
      {estado.tipo === 'naoEncontrado' ? (
        <NotFoundState
          title={t('os.detalhe.naoEncontrada.titulo')}
          message={t('os.detalhe.naoEncontrada.descricao')}
          actionLabel={t('os.status.voltar')}
          onAction={sair}
        />
      ) : null}
      {estado.tipo === 'sucesso' ? (
        <>
          <InlineAlert message={t('os.detalhe.erro.statusNaoEditavel')} tone="warning" flush />
          <Button label={t('os.status.voltar')} onPress={sair} variant="secondary" />
        </>
      ) : null}
    </OrderFormLayout>
  );
}
