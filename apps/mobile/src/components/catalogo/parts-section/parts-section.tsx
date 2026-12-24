import { useRouter } from 'expo-router';
import type { ReactElement } from 'react';

import { CatalogListSection } from '@/components/catalogo/catalog-list-section';
import { PartCard } from '@/components/catalogo/part-card';
import { usePartList } from '@/hooks/use-parts';
import { t } from '@/i18n/strings';
import { selecionarPeca } from '@/navigation/selected-catalog-item';
import type { PecaResumo } from '@/services/parts-types';

export function PartsSection(): ReactElement {
  const router = useRouter();
  const lista = usePartList();

  function movimentar(peca: PecaResumo): void {
    selecionarPeca(peca);
    router.push(`/catalogo/pecas/${peca.id}/movimentacao`);
  }

  return (
    <CatalogListSection
      lista={lista}
      icon="cube-outline"
      onNovo={() => router.push('/catalogo/pecas/nova')}
      renderItem={(peca) => <PartCard peca={peca} onMovimentar={movimentar} />}
      textos={{
        busca: t('catalogo.pecas.busca'),
        carregando: t('catalogo.pecas.carregando'),
        erro: t('catalogo.pecas.erro.lista'),
        vazioTitulo: t('catalogo.pecas.vazio.titulo'),
        vazioMensagem: t('catalogo.pecas.vazio.mensagem'),
        vazioAcao: t('catalogo.pecas.vazio.acao'),
        semResultadoTitulo: t('catalogo.pecas.semResultado.titulo'),
        semResultadoMensagem: (termo) => t('catalogo.pecas.semResultado.mensagem', { termo }),
        novo: t('catalogo.pecas.nova'),
      }}
    />
  );
}
