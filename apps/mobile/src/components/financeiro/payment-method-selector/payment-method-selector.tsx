import { Ionicons } from '@expo/vector-icons';
import { forwardRef, type ReactElement, useEffect } from 'react';
import { AccessibilityInfo, Text, View } from 'react-native';

import { SegmentedControl } from '@/components/ui/segmented-control';
import type { FormaDePagamento } from '@/hooks/use-payment-form';
import type { ChaveTexto } from '@/i18n/strings';
import { t } from '@/i18n/strings';

import { styles, visual } from './payment-method-selector.styles';

const ROTULOS: Readonly<Record<FormaDePagamento, ChaveTexto>> = {
  DINHEIRO: 'fin.pagamento.formaDinheiro',
  PIX: 'fin.pagamento.formaPix',
  CARTAO: 'fin.pagamento.formaCartao',
  BOLETO: 'fin.pagamento.formaBoleto',
};

const FORMAS = Object.keys(ROTULOS) as FormaDePagamento[];

export interface PaymentMethodSelectorProps {
  /** `null`: nada escolhido ainda. */
  readonly value: FormaDePagamento | null;
  readonly onChange: (forma: FormaDePagamento) => void;
  readonly disabled?: boolean;
  readonly errorMessage?: string;
}

/**
 * Forma de pagamento: grupo de opções com estado marcado no leitor de tela. O
 * `ref` aponta o texto de erro, para o foco do leitor chegar até ele.
 */
export const PaymentMethodSelector = forwardRef<Text, PaymentMethodSelectorProps>(
  function PaymentMethodSelector(
    { value, onChange, disabled = false, errorMessage },
    ref,
  ): ReactElement {
    useEffect(() => {
      if (errorMessage !== undefined) {
        AccessibilityInfo.announceForAccessibility(errorMessage);
      }
    }, [errorMessage]);

    return (
      <View style={styles.container}>
        <Text style={styles.label}>{t('fin.pagamento.forma')}</Text>
        <SegmentedControl<FormaDePagamento>
          label={t('fin.pagamento.forma')}
          kind="radio"
          value={value}
          onChange={onChange}
          disabled={disabled}
          invalid={errorMessage !== undefined}
          showCheck
          options={FORMAS.map((forma) => ({ value: forma, label: t(ROTULOS[forma]) }))}
        />
        {errorMessage === undefined ? null : (
          <View style={styles.errorRow}>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Ionicons
                name="warning-outline"
                size={visual.errorIconSize}
                color={visual.errorColor}
              />
            </View>
            <Text
              ref={ref}
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              style={styles.error}
            >
              {errorMessage}
            </Text>
          </View>
        )}
      </View>
    );
  },
);
