import { type ReactElement, useEffect, useRef } from 'react';
import type { TextInput } from 'react-native';

import { OrderFormLayout } from '@/components/ordens/order-form-layout';
import { OrderTotalsCard } from '@/components/ordens/order-totals-card';
import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import { TextField } from '@/components/ui/text-field';
import { formatarMoeda, somarValores } from '@/formatters/currency';
import { formatarNumeroDaOs } from '@/formatters/order-number';
import { useAnnounce } from '@/hooks/use-announce';
import type { ErroDoDesconto } from '@/hooks/use-order-discount-form';
import { t } from '@/i18n/strings';
import type { OrdemDetalhe } from '@/services/order-detail-types';

export interface OrderDiscountViewProps {
  readonly ordem: OrdemDetalhe;
  readonly texto: string;
  readonly erro: ErroDoDesconto | null;
  readonly salvando: boolean;
  readonly onAlterar: (texto: string) => void;
  readonly onSalvar: () => void;
  readonly onSair: () => void;
}

/** "Desconto da OS" (F28 D11, D12, D22 e D23). */
export function OrderDiscountView({
  ordem,
  texto,
  erro,
  salvando,
  onAlterar,
  onSalvar,
  onSair,
}: OrderDiscountViewProps): ReactElement {
  const campo = useRef<TextInput>(null);
  const maximo = formatarMoeda(somarValores(ordem.subtotalServicos, ordem.subtotalPecas));
  const erroDoCampo =
    erro === 'invalido'
      ? t('os.desconto.erro.invalido')
      : erro === 'acimaDoMaximo'
        ? t('os.desconto.erro.acimaDoMaximo', { maximo })
        : undefined;
  useAnnounce(salvando ? t('os.desconto.salvando') : null);

  useEffect(() => {
    if (erroDoCampo !== undefined) {
      campo.current?.focus();
    }
  }, [erroDoCampo]);

  return (
    <OrderFormLayout
      title={t('os.desconto.titulo', { numero: formatarNumeroDaOs(ordem.id) })}
      onBack={() => {
        if (!salvando) {
          onSair();
        }
      }}
      footer={
        <>
          {erro === 'falha' || erro === 'conflito' ? (
            <InlineAlert
              message={t(
                erro === 'falha'
                  ? 'os.desconto.erro.salvar'
                  : 'os.detalhe.erro.gravacaoSimultanea',
              )}
              tone="warning"
              flush
            />
          ) : null}
          <Button
            label={t(erro === 'falha' ? 'app.erro.tentarNovamente' : 'os.desconto.salvar')}
            onPress={onSalvar}
            loading={salvando}
            loadingLabel={t('os.desconto.salvando')}
          />
          <Button
            label={t('os.desconto.cancelar')}
            onPress={onSair}
            variant="secondary"
            disabled={salvando}
          />
        </>
      }
    >
      <OrderTotalsCard
        subtotalServicos={ordem.subtotalServicos}
        subtotalPecas={ordem.subtotalPecas}
        desconto={ordem.desconto}
        valorTotal={ordem.valorTotal}
      />
      <TextField
        ref={campo}
        label={t('os.desconto.campo.rotulo')}
        value={texto}
        onChangeText={onAlterar}
        keyboardType="decimal-pad"
        editable={!salvando}
        errorMessage={erroDoCampo}
        detailedError
      />
      {erroDoCampo === undefined ? (
        <InlineAlert message={t('os.desconto.aviso', { maximo })} tone="info" flush />
      ) : (
        <InlineAlert message={t('os.desconto.erro.resumo')} tone="warning" flush />
      )}
    </OrderFormLayout>
  );
}
