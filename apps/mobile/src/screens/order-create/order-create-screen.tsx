import { useRouter } from 'expo-router';
import { type ReactElement, useEffect } from 'react';

import { OrderCreateForm } from '@/components/ordens/order-create-form';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import { StateView } from '@/components/ui/state-view';
import { useOrderClientOptions } from '@/hooks/use-order-client-options';
import { useOrderForm } from '@/hooks/use-order-form';
import { useOrderVehicleOptions } from '@/hooks/use-order-vehicle-options';
import { t } from '@/i18n/strings';
import { parametrosDeAviso } from '@/navigation/route-params';

/** Nova OS (F28, N1–N12). Salvou: volta à lista com o aviso, que leva só o número. */
export default function NovaOrdemScreen(): ReactElement {
  const router = useRouter();
  const form = useOrderForm();
  const clientes = useOrderClientOptions();
  const veiculos = useOrderVehicleOptions(form.cliente?.id ?? null);
  const { salvo } = form;

  useEffect(() => {
    if (salvo !== null) {
      router.dismissTo({
        pathname: '/ordens-servico',
        params: { ...parametrosDeAviso('osAberta'), os: String(salvo.id) },
      });
    }
  }, [salvo, router]);

  function voltar(): void {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/ordens-servico');
    }
  }

  function cadastrarVeiculo(clienteId: number): void {
    router.push(`/clientes/${clienteId}/veiculos/novo`);
  }

  return (
    <>
      <ScreenHeader
        title={t('os.criar.titulo')}
        back={{ label: t('cabecalho.voltar.rotulo'), onPress: voltar }}
      />
      <ScreenContainer constrained>
        {clientes.cargaInicial === 'carregando' ? (
          <StateView state="loading" loadingLabel={t('os.criar.carregando')} />
        ) : null}

        {clientes.cargaInicial === 'erroConexao' ? (
          <StateView
            state="error"
            title={t('os.criar.erro.carregar.titulo')}
            message={t('app.erro.internet')}
            retryLabel={t('app.erro.tentarNovamente')}
            onRetry={clientes.tentarNovamente}
            secondaryLabel={t('os.criar.erro.carregar.voltar')}
            onSecondaryPress={voltar}
          />
        ) : null}

        {clientes.cargaInicial === 'pronto' ? (
          <OrderCreateForm
            form={form}
            clientes={clientes}
            veiculos={veiculos}
            onCancel={voltar}
            onRegisterVehicle={cadastrarVeiculo}
          />
        ) : null}
      </ScreenContainer>
    </>
  );
}
