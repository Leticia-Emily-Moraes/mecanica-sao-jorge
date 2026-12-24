import type { ReactElement } from 'react';
import { Pressable, Text, View } from 'react-native';

import { StatusBadge } from '@/components/ui/status-badge';
import { formatarStatusDaOs, nomeDoStatusDaOs, tomDoStatusDaOs } from '@/formatters/os-status';
import { type ChaveTexto, t } from '@/i18n/strings';
import type { StatusOs } from '@/services/orders-types';
import { useFocusRing } from '@/theme/use-focus-ring';

import { styles } from './status-option-group.styles';

export interface StatusOptionGroupProps {
  readonly options: readonly StatusOs[];
  readonly value: StatusOs | null;
  readonly onChange: (status: StatusOs) => void;
  readonly disabled?: boolean;
}

/** `ABERTA` não tem texto de ajuda: nenhuma OS volta para ela. */
const AJUDA: Partial<Record<StatusOs, ChaveTexto>> = {
  EM_ANALISE: 'os.status.emAnalise.ajuda',
  AGUARDANDO_PECA: 'os.status.aguardandoPeca.ajuda',
  EM_ANDAMENTO: 'os.status.emAndamento.ajuda',
  FINALIZADA: 'os.status.finalizada.ajuda',
  ENTREGUE: 'os.status.entregue.ajuda',
  CANCELADA: 'os.status.cancelada.ajudaSemMotivo',
};

/** Próximos status como opções de escolha única, com selo e explicação (F28 T1). */
export function StatusOptionGroup({
  options,
  value,
  onChange,
  disabled = false,
}: StatusOptionGroupProps): ReactElement {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t('os.status.proximo')}
      style={styles.group}
    >
      {options.map((status) => (
        <StatusOption
          key={status}
          status={status}
          selected={status === value}
          disabled={disabled}
          onPress={() => onChange(status)}
        />
      ))}
    </View>
  );
}

function StatusOption({
  status,
  selected,
  disabled,
  onPress,
}: {
  readonly status: StatusOs;
  readonly selected: boolean;
  readonly disabled: boolean;
  readonly onPress: () => void;
}): ReactElement {
  const { focusRingStyle, onFocus, onBlur } = useFocusRing();
  const chaveDaAjuda = AJUDA[status];
  const ajuda = chaveDaAjuda === undefined ? undefined : t(chaveDaAjuda);
  const nome = nomeDoStatusDaOs(status);

  return (
    <View style={[styles.ring, focusRingStyle]}>
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={
          ajuda === undefined ? nome : t('os.status.opcao.rotulo', { status: nome, ajuda })
        }
        accessibilityState={{ checked: selected, selected, disabled }}
        disabled={disabled}
        onPress={onPress}
        onFocus={onFocus}
        onBlur={onBlur}
        style={[styles.option, selected && styles.optionSelected]}
      >
        <View style={[styles.radio, selected && styles.radioSelected]}>
          {selected ? <View testID="status-option-dot" style={styles.radioDot} /> : null}
        </View>
        <View style={styles.texts}>
          <View style={styles.badge}>
            <StatusBadge label={formatarStatusDaOs(status)} tone={tomDoStatusDaOs(status)} />
          </View>
          {ajuda === undefined ? null : <Text style={styles.help}>{ajuda}</Text>}
        </View>
      </Pressable>
    </View>
  );
}
