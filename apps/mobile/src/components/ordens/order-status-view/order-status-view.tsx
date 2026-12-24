import type { ReactElement } from 'react';
import { Text } from 'react-native';

import { OrderCurrentStatusCard } from '@/components/ordens/order-current-status-card';
import { OrderFormLayout } from '@/components/ordens/order-form-layout';
import { StatusOptionGroup } from '@/components/ordens/status-option-group';
import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import type { ErroDaTroca } from '@/hooks/use-order-status-form';
import { t } from '@/i18n/strings';
import type { StatusOs } from '@/services/orders-types';

import { styles } from './order-status-view.styles';

export interface OrderStatusViewProps {
  readonly ordemId: number;
  readonly status: StatusOs;
  readonly opcoes: readonly StatusOs[];
  readonly escolha: StatusOs | null;
  readonly cancelando: boolean;
  readonly salvando: boolean;
  readonly erro: ErroDaTroca | null;
  /** A releitura falhou; status e opções podem estar desatualizados. */
  readonly falhaAoAtualizar: boolean;
  readonly onEscolher: (status: StatusOs) => void;
  readonly onConfirmar: () => void;
  readonly onVoltarAsOpcoes: () => void;
  /** Sai da tela e volta ao detalhe. */
  readonly onSair: () => void;
}

function mensagemDoErro(erro: ErroDaTroca): string {
  switch (erro.tipo) {
    case 'escolhaObrigatoria':
      return t('os.status.escolha.obrigatoria');
    case 'conflito':
      return t('os.detalhe.erro.gravacaoSimultanea');
    case 'falha':
      return t('os.status.erro.salvar');
    case 'recusada':
      // O motivo da transição tem texto do app; outro código mostra o que a API disse.
      return erro.codigo === 'OS_TRANSICAO_INVALIDA'
        ? t('os.status.erro.transicao')
        : erro.mensagem;
  }
}

/** "Alterar status" (F28 T1, T2, T5, T8) e a confirmação de cancelamento (T3, T9). */
export function OrderStatusView({
  ordemId,
  status,
  opcoes,
  escolha,
  cancelando,
  salvando,
  erro,
  falhaAoAtualizar,
  onEscolher,
  onConfirmar,
  onVoltarAsOpcoes,
  onSair,
}: OrderStatusViewProps): ReactElement {
  const semOpcoes = opcoes.length === 0;

  function voltar(): void {
    if (salvando) {
      return;
    }
    if (cancelando) {
      onVoltarAsOpcoes();
    } else {
      onSair();
    }
  }

  return (
    <OrderFormLayout
      title={t(cancelando ? 'os.cancelar.titulo' : 'os.status.titulo')}
      onBack={voltar}
      footer={
        semOpcoes ? (
          <Button label={t('os.status.voltar')} onPress={onSair} variant="secondary" />
        ) : (
          <>
            <Button
              label={t(
                erro?.tipo === 'falha'
                  ? 'app.erro.tentarNovamente'
                  : cancelando
                    ? 'os.cancelar.confirmar'
                    : 'os.status.confirmar',
              )}
              loading={salvando}
              loadingLabel={t(cancelando ? 'os.status.cancelar.salvando' : 'os.status.salvando')}
              onPress={onConfirmar}
            />
            <Button
              label={t(cancelando ? 'os.cancelar.voltar' : 'os.status.desistir')}
              onPress={voltar}
              variant="secondary"
              disabled={salvando}
            />
          </>
        )
      }
    >
      {falhaAoAtualizar ? <InlineAlert message={t('os.detalhe.erroAtualizar')} flush /> : null}
      {erro === null ? null : (
        <InlineAlert
          message={mensagemDoErro(erro)}
          tone={erro.tipo === 'recusada' || erro.tipo === 'conflito' ? 'warning' : 'default'}
          flush
        />
      )}
      <OrderCurrentStatusCard ordemId={ordemId} status={status} />
      {semOpcoes ? <InlineAlert message={t('os.status.final.aviso')} tone="info" flush /> : null}
      {cancelando ? <InlineAlert message={t('os.cancelar.aviso')} tone="warning" flush /> : null}
      {semOpcoes || cancelando ? null : (
        <>
          <Text accessibilityRole="header" style={styles.title}>
            {t('os.status.proximo')}
          </Text>
          <StatusOptionGroup
            options={opcoes}
            value={escolha}
            onChange={onEscolher}
            disabled={salvando}
          />
        </>
      )}
    </OrderFormLayout>
  );
}
