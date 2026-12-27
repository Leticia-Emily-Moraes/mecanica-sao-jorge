import { type ReactElement, useEffect, useRef } from 'react';
import {
  AccessibilityInfo,
  findNodeHandle,
  Keyboard,
  Text,
  type TextInput,
  View,
} from 'react-native';

import { CatalogFormLayout, textoDoErro } from '@/components/catalogo/catalog-form-layout';
import { textoDoStatus } from '@/components/financeiro/parcel-status-badge';
import { PaymentMethodSelector } from '@/components/financeiro/payment-method-selector';
import { Button } from '@/components/ui/button';
import { InfoCard } from '@/components/ui/info-card';
import { InlineAlert } from '@/components/ui/inline-alert';
import { NotFoundState } from '@/components/ui/not-found-state';
import { TextField } from '@/components/ui/text-field';
import { formatarMoeda } from '@/formatters/currency';
import { formatarDia, mascararDia } from '@/formatters/order-date';
import { formatarNumeroDaOs } from '@/formatters/order-number';
import { useAnnounce } from '@/hooks/use-announce';
import { useDiscardChangesGuard } from '@/hooks/use-discard-changes-guard';
import type { Parcela } from '@/hooks/use-parcel-list';
import { usePaymentForm } from '@/hooks/use-payment-form';
import { t } from '@/i18n/strings';

import { styles } from './payment-form.styles';

export interface PaymentFormProps {
  readonly parcela: Parcela;
  readonly onSair: () => void;
  readonly onRegistrado: () => void;
}

/** "Registrar pagamento" (F43, FR1 a FR8). Saldo e status vêm da API, sem conta no app. */
export function PaymentForm({ parcela, onSair, onRegistrado }: PaymentFormProps): ReactElement {
  const form = usePaymentForm(parcela);
  const { valores, errosDeCampo, estadoEnvio, regra, recusas, parcelaMudou } = form;
  const valorRef = useRef<TextInput>(null);
  const formaRef = useRef<Text>(null);
  const dataRef = useRef<TextInput>(null);
  const enviando = estadoEnvio === 'enviando';
  const quitada = parcela.status === 'PAGO' || regra?.codigo === 'PARCELA_QUITADA';
  const excedeSaldo = regra?.codigo === 'PAGAMENTO_EXCEDE_SALDO';
  const guarda = useDiscardChangesGuard(
    form.temAlteracao &&
      !quitada &&
      !parcelaMudou &&
      estadoEnvio !== 'salvo' &&
      estadoEnvio !== 'naoEncontrado',
  );
  useAnnounce(enviando ? t('fin.pagamento.enviando') : null);

  useEffect(() => {
    if (estadoEnvio === 'salvo') {
      onRegistrado();
    }
    // Só a mudança de estado dispara a saída; `onRegistrado` é recriada a cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estadoEnvio]);

  useEffect(() => {
    if (recusas === 0) {
      return;
    }
    if (errosDeCampo.valor !== undefined) {
      valorRef.current?.focus();
    } else if (errosDeCampo.formaPagamento !== undefined) {
      Keyboard.dismiss();
      const alvo = findNodeHandle(formaRef.current);
      if (alvo !== null) {
        AccessibilityInfo.setAccessibilityFocus(alvo);
      }
    } else if (errosDeCampo.data !== undefined) {
      dataRef.current?.focus();
    }
    // Só uma recusa nova move o foco.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recusas]);

  useEffect(() => {
    if (excedeSaldo) {
      valorRef.current?.focus();
    }
  }, [excedeSaldo]);

  function voltar(): void {
    if (!enviando) {
      onSair();
    }
  }

  const titulo = t('fin.pagamento.titulo');

  const contexto = t('fin.pagamento.cliente', {
    numero: formatarNumeroDaOs(parcela.ordemServicoId),
    cliente: parcela.clienteNome,
  });

  if (estadoEnvio === 'naoEncontrado') {
    return (
      <CatalogFormLayout title={titulo} onBack={voltar} guarda={guarda}>
        <NotFoundState
          title={t('fin.pagamento.naoEncontradaTitulo')}
          message={t('fin.pagamento.naoEncontradaTexto')}
          actionLabel={t('fin.pagamento.voltarParcelas')}
          onAction={onSair}
        />
      </CatalogFormLayout>
    );
  }

  if (quitada || parcelaMudou) {
    return (
      <CatalogFormLayout
        title={titulo}
        onBack={voltar}
        guarda={guarda}
        footer={
          <Button
            label={t('fin.pagamento.voltarParcelas')}
            onPress={onSair}
            variant="secondary"
          />
        }
      >
        <View style={styles.form}>
          {quitada ? (
            <View accessible>
              <Text style={styles.summary}>{contexto}</Text>
              <Text style={styles.summary}>
                {t('fin.pagamento.resumoQuitada', {
                  parcela: parcela.numeroParcela,
                  parcelas: parcela.totalParcelas,
                  valor: formatarMoeda(parcela.valorPrevisto),
                  status: textoDoStatus('PAGO'),
                })}
              </Text>
            </View>
          ) : null}
          <InlineAlert
            message={t(quitada ? 'fin.pagamento.quitada' : 'fin.pagamento.parcelaMudou')}
            tone={quitada ? 'info' : 'warning'}
            flush
          />
        </View>
      </CatalogFormLayout>
    );
  }

  let faixa: string | null = null;
  if (form.conflito) {
    faixa = t('fin.pagamento.conflito');
  } else if (
    estadoEnvio === 'erroConexao' ||
    (estadoEnvio === 'erroValidacao' && form.recusaGeral)
  ) {
    faixa = t('fin.pagamento.falha');
  } else if (regra !== null && !excedeSaldo) {
    faixa = regra.mensagem;
  }

  return (
    <CatalogFormLayout
      title={titulo}
      onBack={voltar}
      guarda={guarda}
      footer={
        <Button
          label={t('fin.pagamento.cancelar')}
          onPress={voltar}
          variant="secondary"
          disabled={enviando}
        />
      }
    >
      <View style={styles.form}>
        {faixa === null ? null : <InlineAlert message={faixa} tone="warning" flush />}
        <View accessible>
          <Text style={styles.summary}>{contexto}</Text>
          <Text style={styles.summary}>
            {t('fin.pagamento.resumo', {
              valor: formatarMoeda(parcela.valorPrevisto),
              data: formatarDia(parcela.vencimento),
            })}
          </Text>
        </View>
        <InfoCard
          rows={[
            {
              label: t('fin.pagamento.parcela', {
                parcela: parcela.numeroParcela,
                parcelas: parcela.totalParcelas,
                status: textoDoStatus(parcela.status),
              }),
              value: t('fin.pagamento.saldo', { saldo: formatarMoeda(parcela.saldo) }),
            },
          ]}
        />
        <TextField
          ref={valorRef}
          label={t('fin.pagamento.valor')}
          value={valores.valor}
          onChangeText={(texto) => form.alterar('valor', texto)}
          keyboardType="decimal-pad"
          maxLength={14}
          prefix={t('fin.pagamento.prefixo')}
          placeholder={t('fin.pagamento.valorExemplo')}
          editable={!enviando}
          errorMessage={excedeSaldo ? regra.mensagem : textoDoErro(errosDeCampo.valor)}
          detailedError
        />
        <PaymentMethodSelector
          ref={formaRef}
          value={valores.formaPagamento === '' ? null : valores.formaPagamento}
          onChange={(forma) => form.alterar('formaPagamento', forma)}
          disabled={enviando}
          errorMessage={textoDoErro(errosDeCampo.formaPagamento)}
        />
        <TextField
          ref={dataRef}
          label={t('fin.pagamento.data')}
          placeholder={t('fin.pagamento.dataExemplo')}
          value={valores.data}
          onChangeText={(texto) => form.alterar('data', mascararDia(texto))}
          keyboardType="number-pad"
          editable={!enviando}
          errorMessage={textoDoErro(errosDeCampo.data)}
          detailedError
        />
        <Button
          label={t(
            estadoEnvio === 'erroConexao' ? 'fin.comum.tentarNovamente' : 'fin.pagamento.enviar',
          )}
          onPress={() => void form.enviar()}
          loading={enviando}
          loadingLabel={t('fin.pagamento.enviando')}
        />
      </View>
    </CatalogFormLayout>
  );
}
