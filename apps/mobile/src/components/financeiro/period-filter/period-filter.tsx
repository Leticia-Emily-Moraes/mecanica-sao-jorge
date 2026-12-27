import { Ionicons } from '@expo/vector-icons';
import { forwardRef, type ReactElement, type Ref, useImperativeHandle, useRef } from 'react';
import { Keyboard, Text, type TextInput, View } from 'react-native';

import { textoDoErro } from '@/components/catalogo/catalog-form-layout';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { mascararDia } from '@/formatters/order-date';
import { useAnnounce } from '@/hooks/use-announce';
import type { ErrosDePeriodo, PeriodoDigitado } from '@/hooks/use-entry-list';
import { t } from '@/i18n/strings';

import { styles, visual } from './period-filter.styles';

export interface PeriodFilterRef {
  /** Leva o foco ao campo "De" ("Ajustar o período"). */
  readonly focarInicio: () => void;
}

export interface PeriodFilterProps {
  readonly valores: PeriodoDigitado;
  readonly erros: ErrosDePeriodo;
  readonly onChange: (campo: keyof PeriodoDigitado, texto: string) => void;
  readonly onAplicar: () => void;
}

function PeriodFilterComponent(
  { valores, erros, onChange, onAplicar }: PeriodFilterProps,
  ref: Ref<PeriodFilterRef>,
): ReactElement {
  const inicioRef = useRef<TextInput>(null);
  useImperativeHandle(ref, () => ({ focarInicio: () => inicioRef.current?.focus() }), []);

  const erro = textoDoErro(erros.de ?? erros.ate);
  useAnnounce(erro ?? null);
  const falado = (rotulo: string, invalido: boolean): string =>
    invalido && erro !== undefined ? `${rotulo}, ${erro}` : rotulo;

  function aplicar(): void {
    Keyboard.dismiss();
    onAplicar();
  }

  return (
    <View style={styles.container}>
      <View style={styles.period}>
        <View style={styles.fields}>
          <View style={styles.field}>
            <TextField
              ref={inicioRef}
              label={t('fin.lancamentos.de')}
              accessibilityLabel={falado(t('fin.lancamentos.de'), erros.de !== undefined)}
              placeholder={t('fin.lancamentos.dataExemplo')}
              value={valores.de}
              onChangeText={(texto) => onChange('de', mascararDia(texto))}
              keyboardType="number-pad"
              invalid={erros.de !== undefined}
              detailedError
            />
          </View>
          <View style={styles.field}>
            <TextField
              label={t('fin.lancamentos.ate')}
              accessibilityLabel={falado(t('fin.lancamentos.ate'), erros.ate !== undefined)}
              placeholder={t('fin.lancamentos.dataExemplo')}
              value={valores.ate}
              onChangeText={(texto) => onChange('ate', mascararDia(texto))}
              keyboardType="number-pad"
              invalid={erros.ate !== undefined}
              detailedError
            />
          </View>
        </View>
        {erro === undefined ? null : (
          <View style={styles.errorRow}>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Ionicons
                name="warning-outline"
                size={visual.errorIconSize}
                color={visual.errorColor}
              />
            </View>
            <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
              {erro}
            </Text>
          </View>
        )}
      </View>
      <Button label={t('fin.lancamentos.aplicar')} variant="secondary" onPress={aplicar} />
    </View>
  );
}

/** Período "De/Até" (F43, FL1, FL5, FL7): o erro aparece no próprio campo. */
export const PeriodFilter = forwardRef(PeriodFilterComponent);
