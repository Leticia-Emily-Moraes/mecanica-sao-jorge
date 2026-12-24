import { forwardRef, type ReactElement, useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import { PickerSheet } from '@/components/ui/picker-sheet';
import { SearchField } from '@/components/ui/search-field';
import { SelectField, type SelectFieldHandle } from '@/components/ui/select-field';
import { StateView } from '@/components/ui/state-view';
import { useRestoreFocusOnClose } from '@/hooks/use-restore-focus-on-close';
import type { OrderClientOptions } from '@/hooks/use-order-client-options';
import { t } from '@/i18n/strings';
import type { ClienteDaOs } from '@/services/orders-types';

import { styles } from './order-client-field.styles';

const MAX_BUSCA = 100;

export interface OrderClientFieldProps {
  readonly cliente: ClienteDaOs | null;
  readonly opcoes: OrderClientOptions;
  readonly errorMessage?: string;
  readonly disabled: boolean;
  readonly onSelect: (cliente: ClienteDaOs) => void;
}

/** Seletor de cliente com busca. Mostra só o nome: nada além do preciso para escolher. */
export const OrderClientField = forwardRef<SelectFieldHandle, OrderClientFieldProps>(
  function OrderClientField(
    { cliente, opcoes, errorMessage, disabled, onSelect },
    ref,
  ): ReactElement {
    const [aberto, setAberto] = useState(false);
    const boxRef = useRestoreFocusOnClose(aberto);
    const { estado } = opcoes;
    const clientes = estado.tipo === 'sucesso' ? estado.itens : [];

    function fechar(): void {
      setAberto(false);
    }

    function escolher(id: number): void {
      const escolhido = clientes.find((item) => item.id === id);
      if (escolhido) {
        onSelect(escolhido);
      }
      fechar();
    }

    return (
      <>
        <SelectField
          ref={ref}
          boxRef={boxRef}
          label={t('os.criar.cliente.rotulo')}
          placeholder={t('os.criar.cliente.placeholder')}
          value={cliente?.nome}
          errorMessage={errorMessage}
          disabled={disabled}
          open={aberto}
          onPress={() => setAberto(true)}
        />
        <PickerSheet
          visible={aberto}
          title={t('os.criar.cliente.placeholder')}
          closeLabel={t('os.criar.seletor.fechar')}
          options={clientes.map((item) => ({ id: item.id, label: item.nome }))}
          selectedId={cliente?.id ?? null}
          onSelect={escolher}
          onClose={fechar}
          onEndReached={
            estado.tipo === 'sucesso' && !estado.falhaAoCarregarMais
              ? opcoes.carregarMais
              : undefined
          }
          header={
            <SearchField
              value={opcoes.termo}
              onChangeText={opcoes.alterarTermo}
              onSubmit={opcoes.buscarAgora}
              onClear={opcoes.limpar}
              placeholder={t('os.criar.cliente.busca')}
              label={t('os.criar.cliente.busca')}
              clearLabel={t('os.lista.busca.limpar')}
              maxLength={MAX_BUSCA}
            />
          }
          empty={<EmptyOptions opcoes={opcoes} />}
          footer={<MoreOptions opcoes={opcoes} />}
        />
      </>
    );
  },
);

function EmptyOptions({ opcoes }: { readonly opcoes: OrderClientOptions }): ReactElement | null {
  const { tipo } = opcoes.estado;
  if (tipo === 'carregando') {
    return <StateView state="loading" loadingLabel={t('os.criar.carregando')} />;
  }
  if (tipo === 'erroConexao') {
    return (
      <View style={styles.message}>
        <InlineAlert message={t('os.criar.cliente.erroBusca')} />
        <Button
          label={t('app.erro.tentarNovamente')}
          variant="secondary"
          onPress={opcoes.tentarNovamente}
        />
      </View>
    );
  }
  if (tipo === 'sucesso') {
    return null;
  }
  return (
    <View style={styles.message}>
      <Text accessibilityLiveRegion="polite" style={styles.text}>
        {tipo === 'vazio' ? t('os.criar.cliente.vazio') : t('os.criar.cliente.busca.semResultado')}
      </Text>
    </View>
  );
}

function MoreOptions({ opcoes }: { readonly opcoes: OrderClientOptions }): ReactElement | null {
  const { estado } = opcoes;
  if (estado.tipo !== 'sucesso' || (!estado.carregandoMais && !estado.falhaAoCarregarMais)) {
    return null;
  }
  return (
    <View style={styles.message}>
      <Button
        label={t('os.lista.carregarMais')}
        variant="secondary"
        loading={estado.carregandoMais}
        loadingLabel={t('os.lista.carregarMais')}
        onPress={opcoes.carregarMais}
      />
    </View>
  );
}
