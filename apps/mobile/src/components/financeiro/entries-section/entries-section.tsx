import { type ReactElement, type ReactNode, useRef, useState } from 'react';
import { FlatList, Text, View } from 'react-native';

import { ListFooter } from '@/components/catalogo/list-footer';
import { EntryCard } from '@/components/financeiro/entry-card';
import { PeriodFilter, type PeriodFilterRef } from '@/components/financeiro/period-filter';
import { SectionError } from '@/components/financeiro/section-error';
import { Button } from '@/components/ui/button';
import { FilterChips, type FilterChipOption } from '@/components/ui/filter-chips';
import { InlineAlert } from '@/components/ui/inline-alert';
import { StateView } from '@/components/ui/state-view';
import { formatarDia } from '@/formatters/order-date';
import { useAnnounce } from '@/hooks/use-announce';
import {
  type Lancamento,
  type Periodo,
  type TipoLancamento,
  useEntryList,
} from '@/hooks/use-entry-list';
import { t } from '@/i18n/strings';

import { styles } from './entries-section.styles';

const TODOS = 'TODOS';

type ValorDoFiltro = TipoLancamento | typeof TODOS;

export interface EntriesSectionProps {
  readonly onAbrir: (lancamento: Lancamento) => void;
  readonly onNovo: () => void;
  /** Aviso de resultado, no topo da lista (FL6). */
  readonly aviso?: ReactNode;
}

function textoDoVazio({ dataInicio, dataFim }: Periodo, tipo?: TipoLancamento): string {
  if (tipo !== undefined) {
    return t(tipo === 'ENTRADA' ? 'fin.lancamentos.vazioEntradas' : 'fin.lancamentos.vazioSaidas');
  }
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
 * Lançamentos por tipo e período (F43, FL1 a FL7). Os filtros rolam junto com a
 * lista, para caber em tela pequena e com fonte ampliada.
 */
export function EntriesSection({ onAbrir, onNovo, aviso }: EntriesSectionProps): ReactElement {
  const lista = useEntryList();
  const { estado, periodo, tipo } = lista;
  const filtroRef = useRef<PeriodFilterRef>(null);
  const [filtrou, setFiltrou] = useState(false);
  const filtros: readonly FilterChipOption<ValorDoFiltro>[] = [
    { value: TODOS, label: t('fin.tipo.todos') },
    { value: 'ENTRADA', label: t('fin.tipo.entrada') },
    { value: 'SAIDA', label: t('fin.tipo.saida') },
  ];

  let contagem: string | null = null;
  if (estado.tipo === 'sucesso') {
    contagem =
      estado.total === 1
        ? t('fin.lancamentos.contagemUm')
        : t('fin.lancamentos.contagem', { n: estado.total });
  }
  // O vazio é anunciado também na carga inicial (QA-11); a contagem, só depois de filtrar.
  let anuncio = filtrou ? contagem : null;
  if (estado.tipo === 'vazio') {
    anuncio = t('fin.lancamentos.vazioTitulo');
  }
  useAnnounce(anuncio);

  function aplicar(): void {
    if (lista.aplicar()) {
      setFiltrou(true);
    }
  }

  function filtrarTipo(valor: ValorDoFiltro): void {
    setFiltrou(true);
    lista.filtrarTipo(valor === TODOS ? undefined : valor);
  }

  const sucesso = estado.tipo === 'sucesso' ? estado : null;
  const cabecalho = (
    <View style={styles.header}>
      {aviso}
      <PeriodFilter
        ref={filtroRef}
        valores={lista.campos}
        erros={lista.errosDoPeriodo}
        onChange={lista.alterarCampo}
        onAplicar={aplicar}
      />
      <Button
        label={t('fin.lancamentos.novo')}
        onPress={onNovo}
        // No vazio a ação principal é a do próprio estado (FL2).
        variant={estado.tipo === 'vazio' ? 'secondary' : 'primary'}
      />
      <FilterChips<ValorDoFiltro>
        label={t('fin.lancamentos.filtroRotulo')}
        options={filtros}
        value={tipo ?? TODOS}
        onChange={filtrarTipo}
      />
      {sucesso?.falhaAoAtualizar ? (
        <InlineAlert message={t('fin.lancamentos.erroAtualizar')} />
      ) : null}
      {sucesso ? <Text style={styles.count}>{contagem}</Text> : null}
    </View>
  );

  // Carregando, erro e vazio ocupam o espaço que sobra abaixo dos filtros.
  const semItens = sucesso ? null : (
    <View style={styles.free}>
      {estado.tipo === 'carregando' ? (
        <StateView state="loading" loadingLabel={t('fin.lancamentos.carregando')} />
      ) : null}
      {estado.tipo === 'erroConexao' ? <SectionError onTentar={lista.tentarNovamente} /> : null}
      {estado.tipo === 'vazio' ? (
        <StateView
          state="empty"
          icon="document-text-outline"
          title={t('fin.lancamentos.vazioTitulo')}
          message={textoDoVazio(periodo, tipo)}
          actionLabel={t('fin.lancamentos.ajustar')}
          actionVariant="primary"
          onAction={() => filtroRef.current?.focarInicio()}
        />
      ) : null}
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
      ListEmptyComponent={semItens}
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
