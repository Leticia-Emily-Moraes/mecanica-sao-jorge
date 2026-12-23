import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { ListCard } from '@/components/ui/list-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatarMoeda } from '@/formatters/currency';
import { formatarTempoEstimado } from '@/formatters/hours';
import { t } from '@/i18n/strings';
import type { Servico } from '@/services/service-catalog-types';

import { styles } from './service-card.styles';

export interface ServiceCardProps {
  readonly servico: Servico;
  readonly onPress: (servico: Servico) => void;
}

export function ServiceCard({ servico, onPress }: ServiceCardProps): ReactElement {
  const situacao = servico.ativo
    ? t('catalogo.servicos.ativo')
    : t('catalogo.servicos.inativo');
  const valor = formatarMoeda(servico.valorPadraoMaoObra);
  const tempo = formatarTempoEstimado(servico.tempoEstimadoHoras);
  const rotuloValor = t('catalogo.servicos.card.maoDeObra');

  return (
    <ListCard
      accessibilityLabel={[servico.nome, situacao, rotuloValor, valor, tempo].join(', ')}
      accessibilityHint={t('catalogo.cartao.abrirEdicao')}
      muted={!servico.ativo}
      onPress={() => onPress(servico)}
    >
      <View style={styles.row}>
        <Text style={[styles.name, !servico.ativo && styles.nameInactive]}>{servico.nome}</Text>
        <StatusBadge label={situacao} tone={servico.ativo ? 'active' : 'inactive'} />
      </View>
      <View style={styles.row}>
        <Text style={styles.secondary}>{rotuloValor}</Text>
        <Text style={styles.value}>{valor}</Text>
      </View>
      <Text style={styles.secondary}>{tempo}</Text>
    </ListCard>
  );
}
