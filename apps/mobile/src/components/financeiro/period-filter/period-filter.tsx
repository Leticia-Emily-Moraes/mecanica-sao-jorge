import { forwardRef, type ReactElement, type Ref, useImperativeHandle, useRef } from 'react';
import { Keyboard, type TextInput, View } from 'react-native';

import { textoDoErro } from '@/components/catalogo/catalog-form-layout';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { mascararDia } from '@/formatters/order-date';
import type { ErrosDePeriodo, PeriodoDigitado } from '@/hooks/use-entry-list';
import { t } from '@/i18n/strings';

import { styles } from './period-filter.styles';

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

  function aplicar(): void {
    Keyboard.dismiss();
    onAplicar();
  }

  return (
    <View style={styles.container}>
      <View style={styles.fields}>
        <View style={styles.field}>
          <TextField
            ref={inicioRef}
            label={t('fin.lancamentos.de')}
            placeholder={t('fin.lancamentos.dataExemplo')}
            value={valores.de}
            onChangeText={(texto) => onChange('de', mascararDia(texto))}
            keyboardType="number-pad"
            errorMessage={textoDoErro(erros.de)}
            detailedError
          />
        </View>
        <View style={styles.field}>
          <TextField
            label={t('fin.lancamentos.ate')}
            placeholder={t('fin.lancamentos.dataExemplo')}
            value={valores.ate}
            onChangeText={(texto) => onChange('ate', mascararDia(texto))}
            keyboardType="number-pad"
            errorMessage={textoDoErro(erros.ate)}
            detailedError
          />
        </View>
      </View>
      <Button label={t('fin.lancamentos.aplicar')} variant="secondary" onPress={aplicar} />
    </View>
  );
}

/** Período "De/Até" (F43, FL1, FL5, FL7): o erro aparece no próprio campo. */
export const PeriodFilter = forwardRef(PeriodFilterComponent);
