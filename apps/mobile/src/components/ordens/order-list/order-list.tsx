import type { ReactElement } from 'react';
import { FlatList, View } from 'react-native';

import { OrderCard } from '@/components/ordens/order-card';
import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import { StateView } from '@/components/ui/state-view';
import { t } from '@/i18n/strings';
import type { OrdemResumo } from '@/services/orders-types';

import { styles } from './order-list.styles';

export interface OrderListProps {
  readonly ordens: ReadonlyArray<OrdemResumo>;
  readonly atualizando: boolean;
  readonly falhaAoAtualizar: boolean;
  readonly carregandoMais: boolean;
  readonly falhaAoCarregarMais: boolean;
  readonly onAtualizar: () => void;
  readonly onCarregarMais: () => void;
  readonly onNova: () => void;
  readonly onAbrir: (id: number) => void;
}

export function OrderList({
  ordens,
  atualizando,
  falhaAoAtualizar,
  carregandoMais,
  falhaAoCarregarMais,
  onAtualizar,
  onCarregarMais,
  onNova,
  onAbrir,
}: OrderListProps): ReactElement {
  return (
    <View style={styles.container}>
      {falhaAoAtualizar ? <InlineAlert message={t('os.lista.erroAtualizar')} /> : null}
      <FlatList
        testID="order-list"
        data={ordens}
        keyExtractor={(ordem) => String(ordem.id)}
        renderItem={({ item }) => <OrderCard ordem={item} onAbrir={onAbrir} />}
        ItemSeparatorComponent={Separator}
        refreshing={atualizando}
        onRefresh={onAtualizar}
        // Depois de uma falha, quem pede de novo é o botão: rolar não repete sozinho.
        onEndReached={falhaAoCarregarMais ? undefined : onCarregarMais}
        onEndReachedThreshold={0.5}
        keyboardShouldPersistTaps="handled"
        ListFooterComponent={
          <Footer
            carregando={carregandoMais}
            falhou={falhaAoCarregarMais}
            onTentar={onCarregarMais}
          />
        }
      />
      <View style={styles.action}>
        <Button label={t('os.lista.nova')} icon="add" onPress={onNova} />
      </View>
    </View>
  );
}

function Separator(): ReactElement {
  return <View style={styles.separator} />;
}

function Footer({
  carregando,
  falhou,
  onTentar,
}: {
  readonly carregando: boolean;
  readonly falhou: boolean;
  readonly onTentar: () => void;
}): ReactElement | null {
  if (carregando) {
    return <StateView state="loading" loadingLabel={t('os.lista.carregandoMais')} />;
  }
  if (!falhou) {
    return null;
  }
  return (
    <View style={styles.footer}>
      <InlineAlert message={t('os.lista.erroCarregarMais')} />
      <Button label={t('os.lista.carregarMais')} variant="secondary" onPress={onTentar} />
    </View>
  );
}
