import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { type ReactElement, useState } from 'react';

import { PaymentForm } from '@/components/financeiro/payment-form';
import { lerIdDaRota, parametrosDeAviso } from '@/navigation/route-params';
import { lerParcelaSelecionada } from '@/navigation/selected-parcel';

/** Registro de pagamento (F43). Só o id vem da rota; a parcela vem da memória. */
export default function PagamentoScreen(): ReactElement {
  const router = useRouter();
  const parametros = useLocalSearchParams<{ parcelaId?: string }>();
  const [parcela] = useState(() => lerParcelaSelecionada(lerIdDaRota(parametros.parcelaId)));

  // Recarga ou link direto: sem a parcela não há o que mostrar nem como buscá-la.
  if (parcela === null) {
    return <Redirect href="/financeiro" />;
  }

  return (
    <PaymentForm
      parcela={parcela}
      onSair={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/financeiro');
        }
      }}
      onRegistrado={() => {
        router.dismissTo({
          pathname: '/financeiro',
          params: parametrosDeAviso('pagamentoRegistrado'),
        });
      }}
    />
  );
}
