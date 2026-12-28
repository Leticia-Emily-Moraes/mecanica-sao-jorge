import type { ReactElement } from 'react';
import { FlatList, View } from 'react-native';

import { InstallmentRow } from '@/components/pagamentos/installment-row';
import { PaymentsListFooter } from '@/components/pagamentos/payments-list-footer';
import { PaymentsSection } from '@/components/pagamentos/payments-section';
import type { PendingPayments } from '@/hooks/use-pending-payments';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

import { styles } from './installment-list.styles';

export interface InstallmentListProps {
  readonly pagamentos: PendingPayments;
  /** O que vem antes de Pagamentos na mesma rolagem (a Garagem). */
  readonly header: ReactElement;
  /** Há recarga em andamento, de qualquer parte da tela. */
  readonly refreshing: boolean;
  readonly onRefresh: () => void;
}

/**
 * A única lista rolável do Início (virtualizada): o cabeçalho traz a Garagem e o
 * resumo, e os itens são as parcelas, na ordem da API.
 */
export function InstallmentList({
  pagamentos,
  header,
  refreshing,
  onRefresh,
}: InstallmentListProps): ReactElement {
  const puxar = usePullToRefresh(refreshing, onRefresh);
  const { lista, carregarMais } = pagamentos;
  // Enquanto a seção mostra o carregando inteiro, nenhuma linha aparece solta.
  const sucesso = lista.tipo === 'sucesso' && !pagamentos.primeiraCarga ? lista : null;
  const parcelas = sucesso?.itens ?? [];

  return (
    <FlatList
      testID="home-list"
      contentContainerStyle={styles.content}
      data={parcelas}
      keyExtractor={(parcela) => String(parcela.id)}
      refreshing={puxar.refreshing}
      onRefresh={puxar.onRefresh}
      onEndReachedThreshold={0.5}
      // Depois de uma falha só o botão do rodapé repete a página.
      onEndReached={() => {
        if (sucesso !== null && !sucesso.falhaAoCarregarMais) {
          carregarMais();
        }
      }}
      ListHeaderComponent={
        <View style={styles.header}>
          {header}
          <PaymentsSection pagamentos={pagamentos} />
        </View>
      }
      ListFooterComponent={
        <PaymentsListFooter
          loading={sucesso?.carregandoMais ?? false}
          failed={sucesso?.falhaAoCarregarMais ?? false}
          onRetry={carregarMais}
        />
      }
      renderItem={({ item, index }) => (
        <InstallmentRow parcela={item} first={index === 0} last={index === parcelas.length - 1} />
      )}
    />
  );
}
