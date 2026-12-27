import { type ReactElement, useRef, useState } from 'react';
import { FlatList, Text, View } from 'react-native';

import { ListFooter } from '@/components/catalogo/list-footer';
import { EntryCard } from '@/components/financeiro/entry-card';
import { PeriodFilter, type PeriodFilterRef } from '@/components/financeiro/period-filter';
import { SectionError } from '@/components/financeiro/section-error';
import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import { StateView } from '@/components/ui/state-view';
import { formatarDia } from '@/formatters/order-date';
import { useAnnounce } from '@/hooks/use-announce';
import { type Lancamento, type Periodo, useEntryList } from '@/hooks/use-entry-list';
import { t } from '@/i18n/strings';

import { styles } from './entries-section.styles';

export interface EntriesSectionProps {
  readonly onAbrir: (lancamento: Lancamento) => void;
  readonly onNovo: () => void;
}

function textoDoVazio({ dataInicio, dataFim }: Periodo): string {
  if (dataInicio !== undefined && dataFim !== undefined) {
    return t('fin.lancamentos.vazioTexto', {
      inicio: formatarDia(dataInicio),
      fim: formatarDia(dataFim),
    });
  }
  if (dataInicio !== undefined) {
    return t('fin.lancamentos.vazioDesde', { inicio: formatarDia(dataInicio) });
  }
  return dataFim === undefined
    ? t('fin.lancamentos.vazioSemPeriodo')
    : t('fin.lancamentos.vazioAte', { fim: formatarDia(dataFim) });
}

/**
 * Lançamentos por período (F43, FL1 a FL5 e FL7). O filtro rola junto com a
 * lista, para caber em tela pequena e com fonte ampliada.
 */
export function EntriesSection({ onAbrir, onNovo }: EntriesSectionProps): ReactElement {
  const lista = useEntryList();
  const { estado, periodo } = lista;
  const filtroRef = useRef<PeriodFilterRef>(null);
  const [aplicou, setAplicou] = useState(false);

  let contagem: string | null = null;
  if (estado.tipo === 'sucesso') {
    contagem =
      estado.total === 1
        ? t('fin.lancamentos.contagemUm')
        : t('fin.lancamentos.contagem', { n: estado.total });
  }
  useAnnounce(
    aplicou ? (estado.tipo === 'vazio' ? t('fin.lancamentos.vazioTitulo') : contagem) : null,
  );

  function aplicar(): void {
    if (lista.aplicar()) {
      setAplicou(true);
    }
  }

  const sucesso = estado.tipo === 'sucesso' ? estado : null;
  const cabecalho = (
    <View style={styles.header}>
      <PeriodFilter
        ref={filtroRef}
        valores={lista.campos}
        erros={lista.errosDoPeriodo}
        onChange={lista.alterarCampo}
        onAplicar={aplicar}
      />
      {/* No vazio a ação fica no próprio estado (FL2), sem botão repetido. */}
      {estado.tipo === 'vazio' ? null : (
        <Button label={t('fin.lancamentos.novo')} onPress={onNovo} />
      )}
      {estado.tipo === 'carregando' ? (
        <StateView state="loading" loadingLabel={t('fin.lancamentos.carregando')} />
      ) : null}
      {estado.tipo === 'erroConexao' ? <SectionError onTentar={lista.tentarNovamente} /> : null}
      {estado.tipo === 'vazio' ? (
        <StateView
          state="empty"
          icon="document-text-outline"
          title={t('fin.lancamentos.vazioTitulo')}
          message={textoDoVazio(periodo)}
          actionLabel={t('fin.lancamentos.ajustar')}
          actionVariant="secondary"
          onAction={() => filtroRef.current?.focarInicio()}
          extraActionLabel={t('fin.lancamentos.novo')}
          onExtraAction={onNovo}
        />
      ) : null}
      {sucesso?.falhaAoAtualizar ? (
        <InlineAlert message={t('fin.lancamentos.erroAtualizar')} />
      ) : null}
      {sucesso ? <Text style={styles.count}>{contagem}</Text> : null}
    </View>
  );

  return (
    <FlatList
      testID="entry-list"
      data={sucesso?.itens ?? []}
      keyExtractor={(lancamento) => String(lancamento.id)}
      renderItem={({ item }) => <EntryCard lancamento={item} onAbrir={onAbrir} />}
      ItemSeparatorComponent={Separator}
      ListHeaderComponent={cabecalho}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshing={sucesso?.atualizando ?? false}
      onRefresh={lista.atualizar}
      // Depois de uma falha, quem pede de novo é o botão: rolar não repete sozinho.
      onEndReached={sucesso?.falhaAoCarregarMais ? undefined : lista.carregarMais}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        sucesso ? (
          <ListFooter
            carregando={sucesso.carregandoMais}
            falhou={sucesso.falhaAoCarregarMais}
            onTentar={lista.carregarMais}
          />
        ) : null
      }
    />
  );
}

function Separator(): ReactElement {
  return <View style={styles.separator} />;
}
