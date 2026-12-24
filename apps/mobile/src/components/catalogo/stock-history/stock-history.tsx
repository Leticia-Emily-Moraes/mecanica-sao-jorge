import type { ReactElement } from 'react';
import { FlatList, View } from 'react-native';

import { ListFooter } from '@/components/catalogo/list-footer';
import { MovementRow } from '@/components/catalogo/movement-row';
import { PartSummary } from '@/components/catalogo/part-summary';
import { InlineAlert } from '@/components/ui/inline-alert';
import { InlineNotice } from '@/components/ui/inline-notice';
import { StateView } from '@/components/ui/state-view';
import type { PaginatedList } from '@/hooks/use-paginated-list';
import { useCurrentPart } from '@/hooks/use-stock-movements';
import { t } from '@/i18n/strings';
import type { PecaResumo } from '@/services/parts-types';
import type { Movimentacao } from '@/services/stock-movements-types';

import { styles } from './stock-history.styles';

export interface StockHistoryProps {
  readonly peca: PecaResumo;
  readonly lista: PaginatedList<Movimentacao>;
  readonly registrada: boolean;
  readonly onDispensarAviso: () => void;
}

/** Resumo da peça e os quatro estados do histórico. */
export function StockHistory({
  peca,
  lista,
  registrada,
  onDispensarAviso,
}: StockHistoryProps): ReactElement {
  const atual = useCurrentPart(peca);
  const { estado } = lista;

  return (
    <View style={styles.content}>
      {registrada ? (
        <InlineNotice
          message={t('catalogo.movimentacao.registrada')}
          onDismiss={onDispensarAviso}
          dismissLabel={t('comum.botaoFechar.rotulo')}
        />
      ) : null}
      <PartSummary
        titulo={t('catalogo.historico.peca', { nome: peca.nome, codigo: peca.codigo })}
        quantidade={atual?.quantidadeEstoque ?? null}
        minimo={atual?.estoqueMinimo ?? null}
        estoqueBaixo={atual?.estoqueBaixo}
      />

      {estado.tipo === 'carregando' ? (
        <StateView state="loading" loadingLabel={t('catalogo.historico.carregando')} />
      ) : null}

      {estado.tipo === 'erroConexao' ? (
        <StateView
          state="error"
          title={t('catalogo.erro.carregarTitulo')}
          message={t('catalogo.historico.erro')}
          retryLabel={t('catalogo.acao.tentarNovamente')}
          onRetry={lista.tentarNovamente}
        />
      ) : null}

      {estado.tipo === 'vazio' ? (
        <StateView
          state="empty"
          icon="cube-outline"
          title={t('catalogo.historico.vazio.titulo')}
          message={t('catalogo.historico.vazio.mensagem')}
        />
      ) : null}

      {estado.tipo === 'sucesso' ? (
        <>
          {estado.falhaAoAtualizar ? (
            <InlineAlert message={t('catalogo.lista.falhaAtualizar')} />
          ) : null}
          <FlatList
            testID="history-list"
            style={styles.list}
            contentContainerStyle={styles.listContent}
            data={estado.itens}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <MovementRow movimentacao={item} />}
            ItemSeparatorComponent={Separador}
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

function Separador(): ReactElement {
  return <View style={styles.separator} />;
}
