import type { ReactElement, Ref } from 'react';
import type { View } from 'react-native';

import { GarageCard } from '@/components/garagem/garage-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { numeroDaVaga } from '@/formatters/slot-number';
import { formatarTempoNaVaga } from '@/formatters/time-in-slot';
import { t } from '@/i18n/strings';
import type { Vaga } from '@/services/garage-types';

export interface GarageSlotCardProps {
  readonly vaga: Vaga;
  /** Relógio de quem desenha: o tempo na vaga sai daqui, sem cronômetro. */
  readonly agora: Date;
  readonly onPress: (vaga: Vaga) => void;
  readonly triggerRef?: Ref<View>;
}

/** Vaga da garagem: número, tempo, modelo e placa; ou "Livre". */
export function GarageSlotCard({
  vaga,
  agora,
  onPress,
  triggerRef,
}: GarageSlotCardProps): ReactElement {
  const numero = numeroDaVaga(vaga.numero);

  if (vaga.veiculo === null) {
    return (
      <GarageCard
        icon="livre"
        overline={t('inicio.garagem.numero', { numero })}
        title={t('inicio.garagem.livre')}
        onPress={() => onPress(vaga)}
        accessibilityLabel={t('inicio.garagem.rotuloLivre', { numero })}
        triggerRef={triggerRef}
      />
    );
  }

  const tempo = formatarTempoNaVaga(vaga.ocupadaDesde, agora);
  const { modelo, placa } = vaga.veiculo;

  return (
    <GarageCard
      icon="carro"
      overline={t('inicio.garagem.comTempo', { numero, tempo: tempo.visual })}
      title={t('inicio.garagem.veiculo', { modelo, placa })}
      badge={<StatusBadge tone="filled" label={t('inicio.garagem.ocupada')} />}
      onPress={() => onPress(vaga)}
      accessibilityLabel={t(
        tempo.informado ? 'inicio.garagem.rotuloOcupada' : 'inicio.garagem.rotuloSemTempo',
        {
          numero,
          tempo: tempo.falado,
          veiculo: t('inicio.garagem.veiculoFalado', { modelo, placa }),
        },
      )}
      triggerRef={triggerRef}
    />
  );
}
