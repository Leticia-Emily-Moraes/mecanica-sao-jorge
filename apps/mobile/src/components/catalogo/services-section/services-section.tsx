import { useRouter } from 'expo-router';
import type { ReactElement } from 'react';

import { CatalogListSection } from '@/components/catalogo/catalog-list-section';
import { ServiceCard } from '@/components/catalogo/service-card';
import { useServiceList } from '@/hooks/use-service-catalog';
import { t } from '@/i18n/strings';
import { selecionarServico } from '@/navigation/selected-catalog-item';
import type { Servico } from '@/services/service-catalog-types';

export function ServicesSection(): ReactElement {
  const router = useRouter();
  const lista = useServiceList();

  function editar(servico: Servico): void {
    selecionarServico(servico);
    router.push(`/catalogo/servicos/${servico.id}/editar`);
  }

  return (
    <CatalogListSection
      lista={lista}
      icon="cube-outline"
      onNovo={() => router.push('/catalogo/servicos/novo')}
      renderItem={(servico) => <ServiceCard servico={servico} onPress={editar} />}
      textos={{
        busca: t('catalogo.servicos.busca'),
        carregando: t('catalogo.servicos.carregando'),
        erro: t('catalogo.servicos.erro.lista'),
        vazioTitulo: t('catalogo.servicos.vazio.titulo'),
        vazioMensagem: t('catalogo.servicos.vazio.mensagem'),
        vazioAcao: t('catalogo.servicos.vazio.acao'),
        semResultadoTitulo: t('catalogo.servicos.semResultado.titulo'),
        semResultadoMensagem: (termo) => t('catalogo.servicos.semResultado.mensagem', { termo }),
        novo: t('catalogo.servicos.novo'),
      }}
    />
  );
}
