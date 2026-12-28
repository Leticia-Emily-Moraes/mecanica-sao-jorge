import { useRouter } from 'expo-router';
import type { ReactElement } from 'react';

import { EntryForm } from '@/components/financeiro/entry-form';
import { parametrosDeAviso } from '@/navigation/route-params';

/** Novo lançamento manual (F43). Salvo, volta aos lançamentos, que recarregam ao ganhar foco. */
export default function NovoLancamentoScreen(): ReactElement {
  const router = useRouter();

  function sair(): void {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/financeiro');
    }
  }

  return (
    <EntryForm
      onSair={sair}
      onRegistrado={() =>
        router.dismissTo({
          pathname: '/financeiro',
          params: parametrosDeAviso('lancamentoRegistrado'),
        })
      }
    />
  );
}
