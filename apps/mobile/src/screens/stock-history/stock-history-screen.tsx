import { useLocalSearchParams, useRouter } from 'expo-router';
import { type ReactElement, useState } from 'react';

import { CatalogNotFound } from '@/components/catalogo/catalog-not-found';
import { StockHistory } from '@/components/catalogo/stock-history';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useRouteNotice } from '@/hooks/use-route-notice';
import { useStockHistory } from '@/hooks/use-stock-movements';
import { t } from '@/i18n/strings';
import { lerAviso, lerAvisoId, lerIdDaRota } from '@/navigation/route-params';
import { lerPecaSelecionada } from '@/navigation/selected-catalog-item';

export default function StockHistoryScreen(): ReactElement {
  const router = useRouter();
  const parametros = useLocalSearchParams<{
    pecaId?: string;
    aviso?: string;
    avisoId?: string;
  }>();
  const [peca] = useState(() => lerPecaSelecionada(lerIdDaRota(parametros.pecaId)));
  const lista = useStockHistory(peca?.id ?? null);
  const { aviso, dispensar } = useRouteNotice(
    lerAviso(parametros.aviso),
    lerAvisoId(parametros.avisoId),
  );
  const { estado } = lista;
  const titulo = t('catalogo.historico.titulo');

  if (peca === null || (estado.tipo === 'erroConexao' && estado.naoEncontrado)) {
    return <CatalogNotFound title={titulo} onBack={() => router.dismissTo('/catalogo')} />;
  }

  return (
    <>
      <ScreenHeader
        title={titulo}
        back={{ label: t('catalogo.acao.voltar'), onPress: () => router.back() }}
      />
      <ScreenContainer constrained>
        <StockHistory
          peca={peca}
          lista={lista}
          registrada={aviso === 'movimentacaoRegistrada'}
          onDispensarAviso={dispensar}
        />
      </ScreenContainer>
    </>
  );
}
