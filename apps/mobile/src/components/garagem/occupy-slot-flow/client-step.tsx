import type { ReactElement } from 'react';
import { FlatList, Text, View } from 'react-native';

import { ClientRow } from '@/components/clientes/client-row';
import { RodapeDaLista } from '@/components/clientes/client-list/client-list';
import { SearchField } from '@/components/ui/search-field';
import { StateView } from '@/components/ui/state-view';
import { SEARCH_MAX_LENGTH } from '@/config/search';
import { useAnnounce } from '@/hooks/use-announce';
import type { ClientList } from '@/hooks/use-client-list';
import { t } from '@/i18n/strings';
import type { ClienteResumo } from '@/services/clients-types';

import { styles } from './occupy-slot-flow.styles';

export interface ClientStepProps {
  readonly lista: ClientList;
  readonly numero: string;
  readonly onEscolher: (cliente: ClienteResumo) => void;
}

/** Primeiro passo (O1): busca e escolha do cliente. */
export function ClientStep({ lista, numero, onEscolher }: ClientStepProps): ReactElement {
  return (
    <View style={styles.step}>
      <Text style={styles.instruction}>{t('inicio.garagem.cliente.instrucao', { numero })}</Text>
      <SearchField
        value={lista.termo}
        onChangeText={lista.alterarTermo}
        onSubmit={lista.buscarAgora}
        onClear={lista.limpar}
        placeholder={t('inicio.garagem.cliente.busca')}
        label={t('inicio.garagem.cliente.buscaRotulo')}
        clearLabel={t('clientes.lista.busca.limpar')}
        maxLength={SEARCH_MAX_LENGTH}
      />
      <Resultado lista={lista} onEscolher={onEscolher} />
    </View>
  );
}

function Resultado({ lista, onEscolher }: Omit<ClientStepProps, 'numero'>): ReactElement {
  const { estado } = lista;
  const semResultado = estado.tipo === 'vazio' || estado.tipo === 'semResultado';
  useAnnounce(semResultado ? t('inicio.garagem.cliente.semResultado') : null);

  if (estado.tipo === 'carregando') {
    return <StateView state="loading" loadingLabel={t('inicio.garagem.cliente.carregando')} />;
  }
  if (estado.tipo === 'erroConexao') {
    return (
      <StateView
        state="error"
        title={t('inicio.garagem.cliente.erro')}
        message={t('inicio.garagem.erro.mensagem')}
        retryLabel={t('inicio.garagem.erro.tentar')}
        onRetry={lista.tentarNovamente}
      />
    );
  }
  if (estado.tipo !== 'sucesso') {
    return <StateView state="empty" title={t('inicio.garagem.cliente.semResultado')} />;
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.listContent}
      data={estado.itens}
      keyExtractor={(cliente) => String(cliente.id)}
      renderItem={({ item }) => (
        <ClientRow
          cliente={item}
          onPress={() => onEscolher(item)}
          accessibilityHint={t('inicio.garagem.cliente.dica')}
        />
      )}
      ItemSeparatorComponent={Separador}
      keyboardShouldPersistTaps="handled"
      ListFooterComponent={
        <View>
          <RodapeDaLista estado={estado} onCarregarMais={lista.carregarMais} />
          <Text style={styles.footnote}>{t('inicio.garagem.cliente.rodape')}</Text>
        </View>
      }
    />
  );
}

export function Separador(): ReactElement {
  return <View style={styles.separator} />;
}
