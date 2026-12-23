import { useLocalSearchParams, useRouter } from 'expo-router';
import { type ReactElement, useState } from 'react';

import { CatalogNotFound } from '@/components/catalogo/catalog-not-found';
import { MovementForm } from '@/components/catalogo/movement-form';
import { t } from '@/i18n/strings';
import { lerIdDaRota } from '@/navigation/route-params';
import { lerPecaSelecionada } from '@/navigation/selected-catalog-item';

export default function StockMovementScreen(): ReactElement {
  const router = useRouter();
  const { pecaId } = useLocalSearchParams<{ pecaId?: string }>();
  const [peca] = useState(() => lerPecaSelecionada(lerIdDaRota(pecaId)));

  if (peca === null) {
    return (
      <CatalogNotFound
        title={t('catalogo.movimentacao.titulo')}
        onBack={() => router.dismissTo('/catalogo')}
      />
    );
  }
  return <MovementForm peca={peca} />;
}
