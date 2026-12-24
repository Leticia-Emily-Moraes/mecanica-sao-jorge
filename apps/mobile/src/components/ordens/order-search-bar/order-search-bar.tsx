import type { ReactElement } from 'react';
import { View } from 'react-native';

import { SearchField } from '@/components/ui/search-field';
import { t } from '@/i18n/strings';

import { styles } from './order-search-bar.styles';

export interface OrderSearchBarProps {
  readonly value: string;
  readonly onChangeText: (value: string) => void;
  readonly onSubmit: () => void;
  readonly onClear: () => void;
  readonly maxLength: number;
}

/** Busca da lista de OS (F28, O1): campo com os textos da lista e o respiro do desenho. */
export function OrderSearchBar({
  value,
  onChangeText,
  onSubmit,
  onClear,
  maxLength,
}: OrderSearchBarProps): ReactElement {
  return (
    <View style={styles.search}>
      <SearchField
        value={value}
        onChangeText={onChangeText}
        onSubmit={onSubmit}
        onClear={onClear}
        placeholder={t('os.lista.busca.placeholder')}
        label={t('os.lista.busca.rotulo')}
        clearLabel={t('os.lista.busca.limpar')}
        maxLength={maxLength}
      />
    </View>
  );
}
