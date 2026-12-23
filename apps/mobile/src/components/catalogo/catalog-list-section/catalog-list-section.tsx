import { type ReactElement, useMemo } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import { SearchField } from '@/components/ui/search-field';
import type { StateIconName } from '@/components/ui/state-illustration';
import { StateView } from '@/components/ui/state-view';
import { useAnnounce } from '@/hooks/use-announce';
import type { EstadoDeLista, ItemDeLista, PaginatedList } from '@/hooks/use-paginated-list';
import { t } from '@/i18n/strings';

import { styles, visual } from './catalog-list-section.styles';

/** Limite do campo de busca (PRD da F36). */
const BUSCA_MAXIMA = 100;

export interface CatalogListTexts {
  readonly busca: string;
  readonly carregando: string;
  readonly erro: string;
  readonly vazioTitulo: string;
  readonly vazioMensagem: string;
  readonly vazioAcao: string;
  readonly semResultadoTitulo: string;
  readonly semResultadoMensagem: (termo: string) => string;
  readonly novo: string;
}

export interface CatalogListSectionProps<Item extends ItemDeLista> {
  readonly lista: PaginatedList<Item>;
  readonly textos: CatalogListTexts;
  readonly icon: StateIconName;
  readonly renderItem: (item: Item) => ReactElement;
  readonly onNovo: () => void;
}

function anuncioDaBusca<Item>(estado: EstadoDeLista<Item>, termo: string): string | null {
  if (termo === '' || estado.tipo !== 'sucesso') {
    return null;
  }
  return estado.total === 1
    ? t('catalogo.lista.resultado.um')
    : t('catalogo.lista.resultado.varios', { quantidade: estado.total });
}

/** Busca, quatro estados, lista virtualizada e botão de cadastro de uma seção do catálogo. */
export function CatalogListSection<Item extends ItemDeLista>({
  lista,
  textos,
  icon,
  renderItem,
  onNovo,
}: CatalogListSectionProps<Item>): ReactElement {
  const { estado, termo, termoAplicado } = lista;
  useAnnounce(useMemo(() => anuncioDaBusca(estado, termoAplicado), [estado, termoAplicado]));

  return (
    <View style={styles.section}>
      <SearchField
        value={termo}
        onChangeText={lista.alterarTermo}
        onSubmit={lista.buscarAgora}
        onClear={lista.limpar}
        placeholder={textos.busca}
        label={textos.busca}
        clearLabel={t('catalogo.acao.limparBusca')}
        maxLength={BUSCA_MAXIMA}
      />

      {estado.tipo === 'carregando' ? (
        <StateView state="loading" loadingLabel={textos.carregando} />
      ) : null}

      {estado.tipo === 'erroConexao' ? (
        <StateView
          state="error"
          title={t('catalogo.erro.carregarTitulo')}
          message={textos.erro}
          retryLabel={t('catalogo.acao.tentarNovamente')}
          onRetry={lista.tentarNovamente}
        />
      ) : null}

      {estado.tipo === 'vazio' ? (
        <StateView
          state="empty"
          icon={icon}
          title={textos.vazioTitulo}
          message={textos.vazioMensagem}
          actionLabel={textos.vazioAcao}
          onAction={onNovo}
        />
      ) : null}

      {estado.tipo === 'semResultado' ? (
        <StateView
          state="empty"
          icon="search-outline"
          title={textos.semResultadoTitulo}
          message={textos.semResultadoMensagem(termoAplicado)}
          actionLabel={t('catalogo.acao.limparBusca')}
          actionVariant="secondary"
          onAction={lista.limpar}
        />
      ) : null}

      {estado.tipo === 'sucesso' ? (
        <>
          {estado.falhaAoAtualizar ? (
            <InlineAlert message={t('catalogo.lista.falhaAtualizar')} />
          ) : null}
          <FlatList
            testID="catalog-list"
            style={styles.list}
            contentContainerStyle={styles.listContent}
            data={estado.itens}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => renderItem(item)}
            ItemSeparatorComponent={Separador}
            keyboardShouldPersistTaps="handled"
            refreshing={estado.atualizando}
            onRefresh={lista.atualizar}
            onEndReachedThreshold={0.5}
            onEndReached={() => {
              // Depois de falhar, só o botão tenta de novo (sem repetir sozinho).
              if (!estado.falhaAoCarregarMais) {
                lista.carregarMais();
              }
            }}
            ListFooterComponent={
              <Rodape
                carregando={estado.carregandoMais}
                falhou={estado.falhaAoCarregarMais}
                onTentar={lista.carregarMais}
              />
            }
          />
          <View style={styles.newAction}>
            <Button label={textos.novo} icon="add" onPress={onNovo} />
          </View>
        </>
      ) : null}
    </View>
  );
}

function Separador(): ReactElement {
  return <View style={styles.separator} />;
}

function Rodape({
  carregando,
  falhou,
  onTentar,
}: {
  readonly carregando: boolean;
  readonly falhou: boolean;
  readonly onTentar: () => void;
}): ReactElement | null {
  if (carregando) {
    return (
      <View
        accessible
        accessibilityLabel={t('catalogo.lista.carregandoMais')}
        accessibilityLiveRegion="polite"
        style={styles.footer}
      >
        <ActivityIndicator color={visual.spinner} />
        <Text style={styles.footerText}>{t('catalogo.lista.carregandoMais')}</Text>
      </View>
    );
  }
  if (!falhou) {
    return null;
  }
  return (
    <View style={styles.footer}>
      <InlineAlert message={t('catalogo.lista.erroCarregarMais')} />
      <Button
        label={t('catalogo.acao.tentarNovamente')}
        onPress={onTentar}
        variant="outlineAccent"
      />
    </View>
  );
}
