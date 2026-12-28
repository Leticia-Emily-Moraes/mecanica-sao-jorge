import { type ReactElement, type ReactNode, useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';

import { ListFooter } from '@/components/catalogo/list-footer';
import { ParcelCard } from '@/components/financeiro/parcel-card';
import { SectionError } from '@/components/financeiro/section-error';
import { FilterChips, type FilterChipOption } from '@/components/ui/filter-chips';
import { InlineAlert } from '@/components/ui/inline-alert';
import { StateView } from '@/components/ui/state-view';
import { useAnnounce } from '@/hooks/use-announce';
import { type Parcela, type StatusParcela, useParcelList } from '@/hooks/use-parcel-list';
import { t } from '@/i18n/strings';

import { styles } from './parcels-section.styles';

const ABERTO = 'ABERTO';

type ValorDoFiltro = StatusParcela | typeof ABERTO;

export interface ParcelsSectionProps {
  readonly onRegistrar: (parcela: Parcela) => void;
  /** Aviso de resultado, logo abaixo dos filtros. */
  readonly aviso?: ReactNode;
}

/** Parcelas por status (F43, FP1 a FP5): filtro na API, paginação e os quatro estados. */
export function ParcelsSection({ onRegistrar, aviso }: ParcelsSectionProps): ReactElement {
  const lista = useParcelList();
  const { estado, status } = lista;
  const [filtrou, setFiltrou] = useState(false);

  const filtros = useMemo<readonly FilterChipOption<ValorDoFiltro>[]>(
    () => [
      { value: ABERTO, label: t('fin.parcelas.filtroAberto') },
      { value: 'ATRASADO', label: t('fin.parcelas.filtroAtrasadas') },
      { value: 'PENDENTE', label: t('fin.parcelas.filtroPendentes') },
      { value: 'PARCIAL', label: t('fin.parcelas.filtroParciais') },
      { value: 'PAGO', label: t('fin.parcelas.filtroPagas') },
    ],
    [],
  );

  function filtrar(valor: ValorDoFiltro): void {
    setFiltrou(true);
    lista.filtrar(valor === ABERTO ? undefined : valor);
  }

  let contagem: string | null = null;
  if (estado.tipo === 'sucesso') {
    contagem =
      estado.total === 1
        ? t('fin.parcelas.contagemUma')
        : t('fin.parcelas.contagem', { n: estado.total });
  }
  const tituloDoVazio = t(
    status === undefined ? 'fin.parcelas.vazioTitulo' : 'fin.parcelas.vazioFiltroTitulo',
  );
  // O vazio é anunciado também na carga inicial (QA-11); a contagem, só depois de filtrar.
  let anuncio = filtrou ? contagem : null;
  if (estado.tipo === 'vazio') {
    anuncio = tituloDoVazio;
  }
  useAnnounce(anuncio);

  return (
    <View style={styles.container}>
      <FilterChips<ValorDoFiltro>
        label={t('fin.parcelas.filtroRotulo')}
        options={filtros}
        value={status ?? ABERTO}
        onChange={filtrar}
      />
      {aviso}

      {estado.tipo === 'carregando' ? (
        <StateView state="loading" loadingLabel={t('fin.parcelas.carregando')} />
      ) : null}

      {estado.tipo === 'erroConexao' ? <SectionError onTentar={lista.tentarNovamente} /> : null}

      {estado.tipo === 'vazio' && status === undefined ? (
        <StateView
          state="empty"
          icon="document-text-outline"
          title={tituloDoVazio}
          message={t('fin.parcelas.vazioTexto')}
          actionLabel={t('fin.parcelas.verPagas')}
          actionVariant="primary"
          onAction={() => filtrar('PAGO')}
        />
      ) : null}

      {estado.tipo === 'vazio' && status !== undefined ? (
        <StateView state="empty" icon="search-outline" title={tituloDoVazio} />
      ) : null}

      {estado.tipo === 'sucesso' ? (
        <>
          {estado.falhaAoAtualizar ? (
            <InlineAlert message={t('fin.parcelas.erroAtualizar')} />
          ) : null}
          <Text style={styles.count}>{contagem}</Text>
          <FlatList
            testID="parcel-list"
            data={estado.itens}
            keyExtractor={(parcela) => String(parcela.id)}
            renderItem={({ item }) => <ParcelCard parcela={item} onRegistrar={onRegistrar} />}
            ItemSeparatorComponent={Separator}
            contentContainerStyle={styles.content}
            refreshing={estado.atualizando}
            onRefresh={lista.atualizar}
            // Depois de uma falha, quem pede de novo é o botão: rolar não repete sozinho.
            onEndReached={estado.falhaAoCarregarMais ? undefined : lista.carregarMais}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              <ListFooter
                carregando={estado.carregandoMais}
                falhou={estado.falhaAoCarregarMais}
                onTentar={lista.carregarMais}
              />
            }
          />
        </>
      ) : null}
    </View>
  );
}

function Separator(): ReactElement {
  return <View style={styles.separator} />;
}
