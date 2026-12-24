import { useLocalSearchParams, useRouter } from 'expo-router';
import { type ReactElement, useState } from 'react';

import { CatalogNotFound } from '@/components/catalogo/catalog-not-found';
import { ServiceForm } from '@/components/catalogo/service-form';
import { t } from '@/i18n/strings';
import { lerIdDaRota } from '@/navigation/route-params';
import { lerServicoSelecionado } from '@/navigation/selected-catalog-item';

export default function ServiceEditScreen(): ReactElement {
  const router = useRouter();
  const { servicoId } = useLocalSearchParams<{ servicoId?: string }>();
  const [servico] = useState(() => lerServicoSelecionado(lerIdDaRota(servicoId)));

  if (servico === null) {
    return (
      <CatalogNotFound
        title={t('catalogo.servicos.editar')}
        onBack={() => router.dismissTo('/catalogo')}
      />
    );
  }
  return <ServiceForm servico={servico} />;
}
