import { type ReactElement, type Ref, useEffect, useState } from 'react';
import { FlatList, View } from 'react-native';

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

/** Seção Garagem do Início: os quatro estados e a lista de vagas da API. */
export function GarageSection({
  garagem,
  onPressVaga,
  focusSlotId,
  triggerRef,
}: GarageSectionProps): ReactElement {
  const { estado } = garagem;
  // Indicador só no gesto de puxar: ligado numa recarga programática, o iOS desloca a lista.
  const [puxada, setPuxada] = useState(false);
  const atualizando = estado.tipo === 'sucesso' && estado.atualizando;

  useEffect(() => {
    if (!atualizando) {
      setPuxada(false);
    }
  }, [atualizando]);

  if (estado.tipo !== 'sucesso') {
    return (
      <View style={[styles.content, styles.column]}>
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
    <FlatList
      contentContainerStyle={styles.content}
      data={estado.dados}
      extraData={agora}
      keyExtractor={(vaga) => String(vaga.id)}
      refreshing={puxada && atualizando}
      onRefresh={() => {
        setPuxada(true);
        garagem.atualizar();
      }}
      ItemSeparatorComponent={Separador}
      ListHeaderComponent={
        <View style={styles.header}>
          <GarageSummary vagas={estado.dados} />
          {garagem.falhaAoAtualizar ? (
            <InlineAlert flush message={t('inicio.garagem.falhaAtualizar')} />
          ) : null}
        </View>
      }
      renderItem={({ item }) => (
        <GarageSlotCard
          vaga={item}
          agora={agora}
          onPress={onPressVaga}
          triggerRef={item.id === focusSlotId ? triggerRef : undefined}
        />
      )}
    />
  );
}

function Separador(): ReactElement {
  return <View style={styles.separator} />;
}
