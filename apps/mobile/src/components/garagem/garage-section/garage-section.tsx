import type { ReactElement, Ref } from 'react';
import { View } from 'react-native';

import { GarageLoadError, GarageLoading } from '@/components/garagem/garage-placeholder';
import { GarageSlotCard } from '@/components/garagem/garage-slot-card';
import { GarageSummary } from '@/components/garagem/garage-summary';
import { InlineAlert } from '@/components/ui/inline-alert';
import type { Garagem } from '@/hooks/use-garage';
import { t } from '@/i18n/strings';
import type { Vaga } from '@/services/garage-types';

import { styles } from './garage-section.styles';

export interface GarageSectionProps {
  readonly garagem: Garagem;
  readonly onPressVaga: (vaga: Vaga) => void;
  /** O cartão desta vaga recebe `triggerRef`, para o foco voltar a ele. */
  readonly focusSlotId: number | null;
  readonly triggerRef: Ref<View>;
}

/**
 * Seção Garagem do Início: os quatro estados e as vagas da API. Não rola por
 * conta própria: é o cabeçalho da lista do Início (F54), e são poucas vagas.
 */
export function GarageSection({
  garagem,
  onPressVaga,
  focusSlotId,
  triggerRef,
}: GarageSectionProps): ReactElement {
  const { estado } = garagem;

  if (estado.tipo !== 'sucesso') {
    return (
      <View style={styles.section}>
        <GarageSummary />
        {estado.tipo === 'carregando' ? (
          <GarageLoading />
        ) : (
          <GarageLoadError onRetry={garagem.tentarNovamente} />
        )}
      </View>
    );
  }

  // Sem cronômetro: o tempo é recalculado a cada recarga e volta à tela.
  const agora = new Date();

  return (
    <View style={styles.section}>
      <GarageSummary vagas={estado.dados} />
      {garagem.falhaAoAtualizar ? (
        <InlineAlert flush message={t('inicio.garagem.falhaAtualizar')} />
      ) : null}
      <View style={styles.cards}>
        {estado.dados.map((vaga) => (
          <GarageSlotCard
            key={vaga.id}
            vaga={vaga}
            agora={agora}
            onPress={onPressVaga}
            triggerRef={vaga.id === focusSlotId ? triggerRef : undefined}
          />
        ))}
      </View>
    </View>
  );
}
