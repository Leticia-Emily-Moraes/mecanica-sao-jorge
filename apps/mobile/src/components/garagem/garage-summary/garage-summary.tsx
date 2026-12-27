import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import type { Vaga } from '@/services/garage-types';

import { styles } from './garage-summary.styles';

export interface GarageSummaryProps {
  /** Sem vagas (carregando ou erro) mostra só o título. */
  readonly vagas?: ReadonlyArray<Vaga>;
}

/** Título da seção, indicador "N de M ocupadas" e barra com um segmento por vaga. */
export function GarageSummary({ vagas }: GarageSummaryProps): ReactElement {
  const ocupadas = vagas?.filter((vaga) => vaga.veiculo !== null).length ?? 0;
  const totais = { ocupadas, total: vagas?.length ?? 0 };

  return (
    <View style={styles.summary}>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>
          {t('inicio.garagem.titulo')}
        </Text>
        {vagas === undefined ? null : (
          <View style={styles.indicator}>
            <Text
              accessibilityLabel={t('inicio.garagem.indicadorFalado', totais)}
              style={styles.indicatorText}
            >
              {t('inicio.garagem.indicador', totais)}
            </Text>
          </View>
        )}
      </View>
      {vagas === undefined ? null : (
        // A barra repete o indicador: fica fora do leitor de tela.
        <View
          testID="garage-occupancy-bar"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.bar}
        >
          {vagas.map((vaga) => (
            <View
              key={vaga.id}
              testID="garage-occupancy-segment"
              style={[styles.segment, vaga.veiculo === null ? styles.free : styles.occupied]}
            />
          ))}
        </View>
      )}
    </View>
  );
}
