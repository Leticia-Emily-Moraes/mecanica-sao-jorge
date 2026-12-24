import { Ionicons } from '@expo/vector-icons';
import { type ReactElement, useState } from 'react';
import { Text, View } from 'react-native';

import { OrderItemCatalog } from '@/components/ordens/order-item-catalog';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import { SelectField } from '@/components/ui/select-field';
import { TextField } from '@/components/ui/text-field';
import { formatarMoeda, preverProduto } from '@/formatters/currency';
import { lerInteiro } from '@/formatters/decimal-input';
import type { ErroDoItem } from '@/hooks/use-order-item-mutations';
import type { OpcaoDeItem, TipoDeItem } from '@/hooks/use-order-item-options';
import { useRestoreFocusOnClose } from '@/hooks/use-restore-focus-on-close';
import { t } from '@/i18n/strings';

import { mensagemDoErroDoItem } from './item-error-message';
import { styles, visual } from './order-add-item-sheet.styles';

/** Dígitos do maior `int` que a API aceita. */
const MAX_DIGITOS = 10;

export interface OrderAddItemSheetProps {
  readonly tipo: TipoDeItem;
  readonly opcao: OpcaoDeItem | null;
  readonly quantidade: string;
  readonly faltaEscolher: boolean;
  readonly quantidadeInvalida: boolean;
  readonly erro: ErroDoItem | null;
  readonly salvando: boolean;
  readonly onEscolher: (opcao: OpcaoDeItem) => void;
  readonly onQuantidade: (texto: string) => void;
  readonly onConfirmar: () => void;
  readonly onFechar: () => void;
}

/** "Adicionar serviço" e "Adicionar peça" (F28 D9, D14 e D18–D21). */
export function OrderAddItemSheet({
  tipo,
  opcao,
  quantidade,
  faltaEscolher,
  quantidadeInvalida,
  erro,
  salvando,
  onEscolher,
  onQuantidade,
  onConfirmar,
  onFechar,
}: OrderAddItemSheetProps): ReactElement {
  const [escolhendo, setEscolhendo] = useState(false);
  const campo = useRestoreFocusOnClose(escolhendo);
  const servico = tipo === 'servico';
  const repetir = erro !== null && erro.tipo !== 'recusado';

  function escolher(escolhida: OpcaoDeItem): void {
    onEscolher(escolhida);
    setEscolhendo(false);
  }

  return (
    <BottomSheet
      visible
      title={t(servico ? 'os.detalhe.adicionarServico' : 'os.detalhe.adicionarPeca')}
      onClose={escolhendo ? () => setEscolhendo(false) : onFechar}
      fullScreen={
        escolhendo ? (
          <OrderItemCatalog
            tipo={tipo}
            selectedId={opcao?.id ?? null}
            onSelect={escolher}
            onClose={() => setEscolhendo(false)}
          />
        ) : undefined
      }
    >
      {erro === null ? null : (
        <InlineAlert message={mensagemDoErroDoItem(erro, tipo)} tone="warning" flush />
      )}
      <View style={styles.fields}>
        <SelectField
          boxRef={campo}
          label={t(servico ? 'os.detalhe.item.servico.rotulo' : 'os.detalhe.item.peca.rotulo')}
          placeholder={t(
            servico ? 'os.detalhe.item.servico.placeholder' : 'os.detalhe.item.peca.placeholder',
          )}
          value={opcao?.nome}
          errorMessage={
            faltaEscolher
              ? t(servico ? 'os.detalhe.item.escolher.servico' : 'os.detalhe.item.escolher.peca')
              : undefined
          }
          disabled={salvando}
          onPress={() => setEscolhendo(true)}
        />
        <TextField
          label={t('os.detalhe.item.quantidade.rotulo')}
          value={quantidade}
          onChangeText={onQuantidade}
          keyboardType="number-pad"
          maxLength={MAX_DIGITOS}
          editable={!salvando}
          errorMessage={quantidadeInvalida ? t('os.detalhe.item.quantidade.invalida') : undefined}
        />
      </View>
      {opcao === null ? null : (
        <ValorCongelado tipo={tipo} valor={opcao.valor} quantidade={lerInteiro(quantidade)} />
      )}
      <Button
        label={t(repetir ? 'app.erro.tentarNovamente' : 'os.detalhe.item.adicionar.confirmar')}
        onPress={onConfirmar}
        loading={salvando}
        loadingLabel={t('os.detalhe.item.adicionar.salvando')}
      />
      <Button
        label={t('os.detalhe.item.adicionar.cancelar')}
        onPress={onFechar}
        variant="secondary"
        disabled={salvando}
      />
    </BottomSheet>
  );
}

/** Prévia do valor que a OS vai congelar; sem quantidade válida, a peça não mostra conta. */
function ValorCongelado({
  tipo,
  valor,
  quantidade,
}: {
  readonly tipo: TipoDeItem;
  readonly valor: number;
  readonly quantidade: number | null;
}): ReactElement | null {
  if (tipo === 'peca' && (quantidade === null || quantidade === 0)) {
    return null;
  }
  const texto =
    tipo === 'servico'
      ? t('os.detalhe.item.valorCongeladoServico', { valor: formatarMoeda(valor) })
      : t('os.detalhe.item.valorCongeladoPeca', {
          quantidade: quantidade ?? 0,
          valor: formatarMoeda(valor),
          total: formatarMoeda(preverProduto(valor, quantidade ?? 0)),
        });

  return (
    <View accessible accessibilityLabel={texto} style={styles.note}>
      <Ionicons name="lock-closed-outline" size={visual.lockSize} color={visual.lockColor} />
      <Text style={styles.noteText}>{texto}</Text>
    </View>
  );
}
