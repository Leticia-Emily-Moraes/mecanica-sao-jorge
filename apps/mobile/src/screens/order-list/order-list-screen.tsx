import { useLocalSearchParams, useRouter } from 'expo-router';
import { type ReactElement, useMemo } from 'react';

import { OrderList } from '@/components/ordens/order-list';
import { FilterChips, type FilterChipOption } from '@/components/ui/filter-chips';
import { InlineNotice } from '@/components/ui/inline-notice';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SearchField } from '@/components/ui/search-field';
import { StateView } from '@/components/ui/state-view';
import { formatarNumeroDaOs } from '@/formatters/order-number';
import { APRESENTACAO_DO_STATUS } from '@/formatters/os-status';
import { useAnnounce } from '@/hooks/use-announce';
import { useOrderList } from '@/hooks/use-order-list';
import type { EstadoDeLista } from '@/hooks/use-paginated-list';
import { useRouteNotice } from '@/hooks/use-route-notice';
import { t } from '@/i18n/strings';
import { lerAviso, lerAvisoId, lerIdDaRota } from '@/navigation/route-params';
import { type OrdemResumo, STATUS_OS, type StatusOs } from '@/services/orders-types';

const TODAS = 'todas';
const MAX_BUSCA = 100;

type ValorDoFiltro = StatusOs | typeof TODAS;

/** Texto falado quando o filtro ou a busca mudam o resultado; sem eles, nada. */
function anuncioDoResultado(
  estado: EstadoDeLista<OrdemResumo>,
  termo: string,
  status: StatusOs | undefined,
): string | null {
  if (termo === '' && status === undefined) {
    return null;
  }
  switch (estado.tipo) {
    case 'semResultado':
      return t('os.lista.busca.semResultado.titulo', { termo });
    case 'vazio':
      return status === undefined ? null : t(APRESENTACAO_DO_STATUS[status].vazio);
    case 'sucesso':
      return estado.total === 1
        ? t('os.lista.anuncio.uma')
        : t('os.lista.anuncio.total', { total: estado.total });
    default:
      return null;
  }
}

/** Lista de OS (F28, O1–O7): busca, filtro por status, paginação e os quatro estados. */
export default function OrdensScreen(): ReactElement {
  const router = useRouter();
  const parametros = useLocalSearchParams<{ aviso?: string; avisoId?: string; os?: string }>();
  const lista = useOrderList();
  const { estado, termo, termoAplicado, status } = lista;
  const notice = useRouteNotice(lerAviso(parametros.aviso), lerAvisoId(parametros.avisoId));
  const idAberta = notice.aviso === 'osAberta' ? lerIdDaRota(parametros.os) : null;

  useAnnounce(
    useMemo(
      () => anuncioDoResultado(estado, termoAplicado, status),
      [estado, termoAplicado, status],
    ),
  );

  const filtros = useMemo<ReadonlyArray<FilterChipOption<ValorDoFiltro>>>(
    () => [
      { value: TODAS, label: t('os.lista.filtro.todas') },
      ...STATUS_OS.map((valor) => ({
        value: valor,
        label: t(APRESENTACAO_DO_STATUS[valor].filtro),
      })),
    ],
    [],
  );

  function abrirPerfil(): void {
    router.push('/perfil');
  }

  function novaOrdem(): void {
    router.push('/ordens-servico/nova');
  }

  return (
    <>
      <ScreenHeader
        title={t('os.lista.titulo')}
        user={{ label: t('cabecalho.usuario.rotulo'), onPress: abrirPerfil }}
      />
      <ScreenContainer constrained>
        {idAberta === null ? null : (
          <InlineNotice
            message={t('os.criar.sucesso.mensagem', { numero: formatarNumeroDaOs(idAberta) })}
            onDismiss={notice.dispensar}
            dismissLabel={t('comum.aviso.dispensar')}
          />
        )}
        <SearchField
          value={termo}
          onChangeText={lista.alterarTermo}
          onSubmit={lista.buscarAgora}
          onClear={lista.limpar}
          placeholder={t('os.lista.busca.placeholder')}
          label={t('os.lista.busca.rotulo')}
          clearLabel={t('os.lista.busca.limpar')}
          maxLength={MAX_BUSCA}
        />
        {lista.mostrarFiltros ? (
          <FilterChips<ValorDoFiltro>
            label={t('os.lista.filtro.rotulo')}
            options={filtros}
            value={status ?? TODAS}
            onChange={(valor) => lista.filtrar(valor === TODAS ? undefined : valor)}
          />
        ) : null}

        {estado.tipo === 'carregando' ? (
          <StateView state="loading" loadingLabel={t('os.lista.carregando')} />
        ) : null}

        {estado.tipo === 'erroConexao' ? (
          <StateView
            state="error"
            title={t('os.lista.erro.titulo')}
            message={t('app.erro.internet')}
            retryLabel={t('app.erro.tentarNovamente')}
            onRetry={lista.tentarNovamente}
          />
        ) : null}

        {estado.tipo === 'vazio' && status === undefined ? (
          <StateView
            state="empty"
            icon="document-text-outline"
            title={t('os.lista.vazio.titulo')}
            message={t('os.lista.vazio.descricao')}
            actionLabel={t('os.lista.vazio.acao')}
            onAction={novaOrdem}
          />
        ) : null}

        {estado.tipo === 'vazio' && status !== undefined ? (
          <StateView
            state="empty"
            icon="search-outline"
            title={t(APRESENTACAO_DO_STATUS[status].vazio)}
            message={t('os.lista.filtro.vazio.descricao')}
            actionLabel={t('os.lista.filtro.limpar')}
            actionVariant="secondary"
            onAction={() => lista.filtrar(undefined)}
            extraActionLabel={t('os.lista.nova')}
            onExtraAction={novaOrdem}
          />
        ) : null}

        {estado.tipo === 'semResultado' ? (
          <StateView
            state="empty"
            icon="search-outline"
            title={t('os.lista.busca.semResultado.titulo', { termo: termoAplicado })}
            message={t('os.lista.busca.semResultado.descricao')}
            actionLabel={t('os.lista.busca.limpar')}
            actionVariant="secondary"
            onAction={lista.limpar}
            extraActionLabel={t('os.lista.nova')}
            onExtraAction={novaOrdem}
          />
        ) : null}

        {estado.tipo === 'sucesso' ? (
          <OrderList
            ordens={estado.itens}
            atualizando={estado.atualizando}
            falhaAoAtualizar={estado.falhaAoAtualizar}
            carregandoMais={estado.carregandoMais}
            falhaAoCarregarMais={estado.falhaAoCarregarMais}
            onAtualizar={lista.atualizar}
            onCarregarMais={lista.carregarMais}
            onNova={novaOrdem}
          />
        ) : null}
      </ScreenContainer>
    </>
  );
}
